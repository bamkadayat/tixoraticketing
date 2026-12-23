import { randomUUID } from "node:crypto";
import request from "supertest";
import { afterAll, expect, it } from "vitest";
import { createApp } from "../../app.ts";
import { TEST_API_ORIGIN, TEST_WEB_ORIGIN, testAuth } from "../../test/auth-settings.ts";
import { testDb } from "../../test/database.ts";
import { TEST_GOOGLE_CLIENT, startFakeGoogle } from "../../test/fake-google.ts";
import { unusedPayments } from "../../test/fake-stripe.ts";

const db = testDb();
const google = await startFakeGoogle();
const app = createApp(db, unusedPayments(), {
  ...testAuth(),
  google: {
    ...TEST_GOOGLE_CLIENT,
    issuer: google.issuer,
    redirectUri: `${TEST_API_ORIGIN}/api/v1/auth/google/callback`,
    stateSecret: "test-only-state-secret",
  },
});
const run = `g-${randomUUID().slice(0, 8)}`;
const UNAVAILABLE = `${TEST_WEB_ORIGIN}/sign-in?error=unavailable`;

afterAll(async () => {
  await db.user.deleteMany({ where: { email: { startsWith: run } } });
  await db.$disconnect();
  await google.close();
});

/* Supertest types Set-Cookie as a string; at runtime it is a list. */
const sessionCookie = (header: unknown) =>
  (Array.isArray(header) ? header.map(String) : []).find((c) => c.startsWith("tixora_session="));

const person = () => {
  const id = randomUUID().slice(0, 8);
  return {
    sub: `sub-${run}-${id}`,
    email: `${run}-${id}@example.no`,
    email_verified: true,
    name: "Kari Nordmann",
  };
};

/* The browser's round trip: start, sign in at the fake Google, come back to the callback with the state cookie. */
async function signInWithGoogle(
  claims: Record<string, unknown>,
  options: { next?: string; state?: string } = {},
) {
  const start = await request(app)
    .get("/api/v1/auth/google/start")
    .query(options.next === undefined ? {} : { next: options.next });
  const stateCookie = /^tixora_google=[^;]*/.exec(start.headers["set-cookie"]?.[0] ?? "")?.[0] ?? "";
  const { code, state } = google.approve(start.headers["location"] ?? "", claims);
  const res = await request(app)
    .get("/api/v1/auth/google/callback")
    .query({ code, state: options.state ?? state })
    .set("Cookie", stateCookie);
  const session = /^tixora_session=[^;]*/.exec(sessionCookie(res.headers["set-cookie"]) ?? "");
  return { location: res.headers["location"], session: session?.[0] ?? null };
}

const signedInUser = async (session: string | null) =>
  (
    await request(app)
      .get("/api/v1/auth/session")
      .set("Cookie", session ?? "")
  ).body as {
    id: string;
    loginMethods: string[];
  } | null;

it("B6-T2 a wrong state is rejected", async () => {
  const claims = person();
  const result = await signInWithGoogle(claims, { state: "not-the-state-we-sent" });

  expect(result).toEqual({ location: UNAVAILABLE, session: null });
  expect(await db.user.count({ where: { email: claims.email } })).toBe(0);
});

it("B6-T2 a wrong nonce is rejected", async () => {
  const claims = { ...person(), nonce: "not-the-nonce-we-sent" };
  const result = await signInWithGoogle(claims);

  expect(result).toEqual({ location: UNAVAILABLE, session: null });
  expect(await db.user.count({ where: { email: claims.email } })).toBe(0);
});

it("B6-T2 an unverified email is rejected", async () => {
  const claims = { ...person(), email_verified: false };
  const result = await signInWithGoogle(claims);

  expect(result).toEqual({ location: UNAVAILABLE, session: null });
  expect(await db.user.count({ where: { email: claims.email } })).toBe(0);
});

it("B6-T2 a verified Google email signs in to the account of that email's link and links Google", async () => {
  const claims = person();
  const linkUser = await db.user.create({
    data: { email: claims.email, loginMethods: { create: { provider: "email", subject: claims.email } } },
    select: { id: true },
  });

  const first = await signInWithGoogle({ ...claims, email: claims.email.toUpperCase() });
  expect(first.location).toBe(`${TEST_WEB_ORIGIN}/tickets`);
  expect(await signedInUser(first.session)).toMatchObject({
    id: linkUser.id,
    loginMethods: ["email", "google"],
  });

  /* Later Google's subject finds the account, even after the Google account's email changed. */
  const changed = `${run}-changed-${randomUUID().slice(0, 8)}@example.no`;
  const second = await signInWithGoogle({ ...claims, email: changed });
  expect((await signedInUser(second.session))?.id).toBe(linkUser.id);
  expect(await db.user.count({ where: { email: { in: [claims.email, changed] } } })).toBe(1);
});

it("B6-T2 cancelling at Google goes back to sign-in with error=cancelled", async () => {
  const start = await request(app).get("/api/v1/auth/google/start");
  const res = await request(app)
    .get("/api/v1/auth/google/callback")
    .query({
      error: "access_denied",
      state: new URL(start.headers["location"] ?? "").searchParams.get("state"),
    })
    .set("Cookie", start.headers["set-cookie"]?.[0] ?? "");

  expect(res.headers["location"]).toBe(`${TEST_WEB_ORIGIN}/sign-in?error=cancelled`);
  expect(sessionCookie(res.headers["set-cookie"])).toBeUndefined();
});

it("B6-T4 next with an external URL falls back to the role's home", async () => {
  for (const next of ["https://evil.example/x", "//evil.example", "/\\evil.example"]) {
    expect((await signInWithGoogle(person(), { next })).location).toBe(`${TEST_WEB_ORIGIN}/tickets`);
  }
  const relative = await signInWithGoogle(person(), { next: "/events/1/checkout" });
  expect(relative.location).toBe(`${TEST_WEB_ORIGIN}/events/1/checkout`);
});
