import { createHash, randomBytes, randomUUID } from "node:crypto";
import type { Server } from "node:http";
import request from "supertest";
import { afterAll, expect, it } from "vitest";
import { createApp } from "../../app.ts";
import { TEST_WEB_ORIGIN, testAuth } from "../../test/auth-settings.ts";
import { testDb } from "../../test/database.ts";
import { fakeMailgun, TEST_MAILGUN } from "../../test/fake-mailgun.ts";
import { unusedPayments } from "../../test/fake-stripe.ts";
import { mailgunSender } from "./mailgun.ts";

const db = testDb();
const payments = unusedPayments();
const mailgun = fakeMailgun();
const run = `t-${randomUUID().slice(0, 8)}`;
let count = 0;
const newEmail = () => `${run}-${String((count += 1))}@example.no`;
const sha256 = (value: string) => createHash("sha256").update(value).digest("hex");
const EXPIRED = `${TEST_WEB_ORIGIN}/sign-in?error=expired`;

/* A new app per test, so each starts with fresh rate limits. */
const newApp = (ownerEmails: string[] = []) =>
  createApp(db, payments, {
    ...testAuth(),
    ownerEmails,
    sendLink: mailgunSender(TEST_MAILGUN, mailgun.fetcher),
  });

afterAll(async () => {
  await db.user.deleteMany({ where: { email: { startsWith: run } } });
  await db.magicLinkToken.deleteMany({ where: { email: { startsWith: run } } });
  await db.$disconnect();
});

type App = ReturnType<typeof newApp>;
const askLink = (app: App, email: string, next?: string) =>
  request(app)
    .post("/api/v1/auth/email")
    .send(next === undefined ? { email } : { email, next });
const verify = (app: App | Server, token: string) =>
  request(app).get(`/api/v1/auth/email/verify?token=${token}`);
async function linkFor(app: App, email: string, next?: string) {
  expect((await askLink(app, email, next)).status).toBe(204);
  return mailgun.tokenFor(email.toLowerCase());
}
const sessionCookie = (res: request.Response) =>
  /^tixora_session=[^;]+/.exec(res.headers["set-cookie"]?.[0] ?? "")?.[0];

it("B6-T1 an email link signs in once; a second use, an expired link or a forged token does not", async () => {
  const app = newApp();
  const email = newEmail();
  const token = await linkFor(app, email);
  expect(await db.magicLinkToken.count({ where: { tokenHash: sha256(token) } })).toBe(1);

  const first = await verify(app, token);
  expect(first.status).toBe(302);
  expect(first.headers["location"]).toBe(`${TEST_WEB_ORIGIN}/tickets`);
  const me = await request(app)
    .get("/api/v1/auth/session")
    .set("Cookie", sessionCookie(first) ?? "");
  expect(me.body).toMatchObject({
    email,
    name: email.split("@")[0],
    role: "attendee",
    loginMethods: ["email"],
  });
  expect((await db.user.findUnique({ where: { email } }))?.emailVerifiedAt).not.toBeNull();

  const second = await verify(app, token);
  expect(second.headers["location"]).toBe(EXPIRED);
  expect(sessionCookie(second)).toBeUndefined();

  const late = await linkFor(app, email);
  await db.magicLinkToken.update({
    where: { tokenHash: sha256(late) },
    data: { expiresAt: new Date(Date.now() - 1) },
  });
  expect((await verify(app, late)).headers["location"]).toBe(EXPIRED);

  for (const forged of [randomBytes(32).toString("base64url"), "not-a-token", ""]) {
    const res = await verify(app, forged);
    expect(res.headers["location"]).toBe(EXPIRED);
    expect(sessionCookie(res)).toBeUndefined();
  }
});

it("B6-T1 clicks on one link at the same time sign in only once", async () => {
  const app = newApp();
  const email = newEmail();
  const token = await linkFor(app, email);

  /* One listening server and eight open database connections, so the clicks overlap in the database
     instead of the first finishing while the others still connect. */
  await Promise.all(Array.from({ length: 8 }, () => db.$executeRaw`SELECT pg_sleep(0.05)`));
  const server = app.listen(0);
  const answers = await Promise.all(Array.from({ length: 8 }, () => verify(server, token)));
  server.close();
  const signedIn = answers.filter((r) => r.headers["location"] === `${TEST_WEB_ORIGIN}/tickets`);
  expect(signedIn).toHaveLength(1);
  expect(answers.filter((r) => r.headers["location"] === EXPIRED)).toHaveLength(7);
  expect(await db.session.count({ where: { user: { email } } })).toBe(1);
});

it("B6-T4 next leads to a page on the web app; an external URL falls back to the role's home", async () => {
  const app = newApp();
  const email = newEmail();
  const inside = await verify(app, await linkFor(app, email, "/events/jazz-night?tier=2"));
  expect(inside.headers["location"]).toBe(`${TEST_WEB_ORIGIN}/events/jazz-night?tier=2`);

  for (const next of ["https://evil.example/x", "//evil.example", "/\\evil.example"]) {
    const res = await verify(app, await linkFor(app, email, next));
    expect(res.headers["location"]).toBe(`${TEST_WEB_ORIGIN}/tickets`);
  }
});

it("B6-T5 OWNER_EMAILS makes an account the owner on every sign-in; other accounts stay attendees", async () => {
  const owner = newEmail();
  const existing = newEmail();
  const other = newEmail();
  await db.user.create({ data: { email: existing } });
  const app = newApp([owner, existing]);

  for (const email of [owner, existing]) {
    const res = await verify(app, await linkFor(app, email));
    expect(res.headers["location"]).toBe(`${TEST_WEB_ORIGIN}/owner/operations`);
    expect((await db.user.findUnique({ where: { email } }))?.role).toBe("owner");
  }
  const res = await verify(app, await linkFor(app, other.toUpperCase()));
  expect(res.headers["location"]).toBe(`${TEST_WEB_ORIGIN}/tickets`);
  expect((await db.user.findUnique({ where: { email: other } }))?.role).toBe("attendee");
});

it("B6-T8 the sixth link for one email in 15 minutes, or the 21st from one IP, answers 429", async () => {
  const app = newApp();
  const email = newEmail();
  for (let i = 0; i < 5; i += 1) expect((await askLink(app, email)).status).toBe(204);

  const sixth = await askLink(app, email);
  expect(sixth.status).toBe(429);
  expect(sixth.body).toMatchObject({ code: "RATE_LIMITED" });
  expect(Number(sixth.headers["retry-after"])).toBeGreaterThan(890);
  expect(Number(sixth.headers["retry-after"])).toBeLessThanOrEqual(900);
  expect(await db.magicLinkToken.count({ where: { email } })).toBe(5);

  for (let i = 0; i < 14; i += 1) expect((await askLink(app, newEmail())).status).toBe(204);
  const fromIp = await askLink(app, newEmail());
  expect(fromIp.status).toBe(429);
  expect(fromIp.headers["retry-after"]).toBeDefined();
});
