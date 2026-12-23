import { createHash } from "node:crypto";
import { sessionUserSchema } from "@tixora/shared";
import request from "supertest";
import { afterAll, expect, it } from "vitest";
import { createApp, type AuthSettings } from "../../app.ts";
import { TEST_WEB_ORIGIN, testAuth } from "../../test/auth-settings.ts";
import { testDb } from "../../test/database.ts";
import { unusedPayments } from "../../test/fake-stripe.ts";
import { sessionFixture } from "../../test/session-fixture.ts";

const db = testDb();
const payments = unusedPayments();
const app = createApp(db, payments, testAuth());
const production: AuthSettings = { ...testAuth(), cookie: { secure: true, domain: "billett.bamtechs.com" } };
const { newUser, signIn, removeUsers } = sessionFixture(db);
const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

afterAll(async () => {
  await removeUsers();
  await db.$disconnect();
});

const sha256 = (value: string) => createHash("sha256").update(value).digest("hex");
const sessionOf = (token: string) => db.session.findUnique({ where: { tokenHash: sha256(token) } });
const session = (cookie?: string) => {
  const req = request(app).get("/api/v1/auth/session");
  return cookie === undefined ? req : req.set("Cookie", cookie);
};
const signOut = (cookie: string, origin?: string) => {
  const req = request(app).post("/api/v1/auth/sign-out").set("Cookie", cookie);
  return origin === undefined ? req : req.set("Origin", origin);
};
const cleared = (header: string | undefined) => header?.includes("Expires=Thu, 01 Jan 1970") === true;

it("B6-T3 the cookie is HttpOnly, SameSite=Lax and Secure in production; the database holds only hashes", async () => {
  const userId = await newUser();
  const { setCookie, token } = await signIn(userId, production);
  const flags = setCookie.split("; ").slice(1);

  expect(token).toMatch(/^[A-Za-z0-9_-]{43}$/);
  expect(flags).toEqual(
    expect.arrayContaining(["HttpOnly", "SameSite=Lax", "Secure", "Path=/", "Domain=billett.bamtechs.com"]),
  );
  const expires = Date.parse(flags.find((f) => f.startsWith("Expires="))?.slice(8) ?? "");
  expect(Math.abs(expires - (Date.now() + 30 * DAY_MS))).toBeLessThan(60_000);

  const rows = await db.session.findMany({ where: { userId } });
  expect(rows.map((r) => r.tokenHash)).toEqual([sha256(token)]);
  expect(JSON.stringify(rows)).not.toContain(token);

  const local = await signIn(userId);
  expect(local.setCookie).not.toMatch(/Secure|Domain/);

  /* Clearing must name the same Domain, or the browser keeps the cookie. */
  const out = await request(createApp(db, payments, production))
    .post("/api/v1/auth/sign-out")
    .set("Cookie", `tixora_session=${token}`)
    .set("Origin", TEST_WEB_ORIGIN);
  expect(out.headers["set-cookie"]?.[0]).toMatch(/Domain=billett\.bamtechs\.com.*Secure/);
});

it("B6 item 3 GET /auth/session returns the signed-in user, else null", async () => {
  const userId = await newUser();
  await db.loginMethod.create({ data: { userId, provider: "email", subject: `${userId}@example.no` } });
  const { cookie } = await signIn(userId);

  const res = await session(cookie);
  expect(res.status).toBe(200);
  expect(res.headers["cache-control"]).toBe("no-store");
  expect(sessionUserSchema.parse(res.body)).toEqual({
    id: userId,
    name: "",
    email: `${userId}@example.no`,
    role: "attendee",
    loginMethods: ["email"],
  });
  expect((await session()).body).toBeNull();
  expect((await session(`tixora_session=${"A".repeat(43)}`)).body).toBeNull();
  expect((await session("tixora_session=not-a-token")).body).toBeNull();
});

it("B6 item 3 an expired session is signed out, deleted and its cookie cleared", async () => {
  const { cookie, token } = await signIn(await newUser());
  await db.session.update({
    where: { tokenHash: sha256(token) },
    data: { expiresAt: new Date(Date.now() - 1000) },
  });

  const res = await session(cookie);
  expect(res.body).toBeNull();
  expect(cleared(res.headers["set-cookie"]?.[0])).toBe(true);
  expect(await sessionOf(token)).toBeNull();
});

it("B6 item 3 a session in use slides to 30 days, writing at most once an hour", async () => {
  const { cookie, token } = await signIn(await newUser());
  const before = await sessionOf(token);
  const fresh = await session(cookie);
  expect(fresh.headers["set-cookie"]).toBeUndefined();
  expect(await sessionOf(token)).toEqual(before);

  const old = { lastSeenAt: new Date(Date.now() - 2 * HOUR_MS), expiresAt: new Date(Date.now() + DAY_MS) };
  await db.session.update({ where: { tokenHash: sha256(token) }, data: old });
  const slid = await session(cookie);
  expect(slid.body).toMatchObject({ role: "attendee" });
  expect(slid.headers["set-cookie"]?.[0]).toMatch(/^tixora_session=.*HttpOnly/);
  const after = await sessionOf(token);
  expect(Math.abs((after?.expiresAt.getTime() ?? 0) - (Date.now() + 30 * DAY_MS))).toBeLessThan(60_000);
  expect(Date.now() - (after?.lastSeenAt.getTime() ?? 0)).toBeLessThan(60_000);
});

it("B6 item 3 sign-out deletes the session row and clears the cookie", async () => {
  const { cookie, token } = await signIn(await newUser());

  const res = await signOut(cookie, TEST_WEB_ORIGIN);
  expect(res.status).toBe(204);
  expect(cleared(res.headers["set-cookie"]?.[0])).toBe(true);
  expect(await sessionOf(token)).toBeNull();
  expect((await session(cookie)).body).toBeNull();
  expect((await signOut(cookie, TEST_WEB_ORIGIN)).status).toBe(204);
});
