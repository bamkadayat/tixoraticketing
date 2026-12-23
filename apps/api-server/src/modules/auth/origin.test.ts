import { createHash, randomUUID } from "node:crypto";
import request from "supertest";
import { afterAll, expect, it } from "vitest";
import { createApp } from "../../app.ts";
import { TEST_API_ORIGIN, testAuth } from "../../test/auth-settings.ts";
import { testDb } from "../../test/database.ts";
import { TEST_WEBHOOK_SECRET, unusedPayments } from "../../test/fake-stripe.ts";
import { sessionFixture } from "../../test/session-fixture.ts";

const db = testDb();
const payments = unusedPayments();
const app = createApp(db, payments, testAuth());
const { newUser, signIn, removeUsers } = sessionFixture(db);

afterAll(async () => {
  await removeUsers();
  await db.$disconnect();
});

const signOut = (cookie: string, origin?: string) => {
  const req = request(app).post("/api/v1/auth/sign-out").set("Cookie", cookie);
  return origin === undefined ? req : req.set("Origin", origin);
};
const sessionOf = (token: string) =>
  db.session.findUnique({ where: { tokenHash: createHash("sha256").update(token).digest("hex") } });

it("B6 item 9 a write with the session cookie must come from the web app or the API", async () => {
  const { cookie, token } = await signIn(await newUser());

  for (const origin of ["https://evil.example", "null", undefined]) {
    const res = await signOut(cookie, origin);
    expect(res.status).toBe(403);
    expect(res.body).toMatchObject({ code: "FORBIDDEN" });
  }
  expect(await sessionOf(token)).not.toBeNull();
  const hold = request(app).post("/api/v1/holds").set("Cookie", cookie).set("Origin", "https://evil.example");
  expect((await hold.send({})).status).toBe(403);
  /* Without the cookie a write acts as no one, so guest checkout is unchanged (400: no Idempotency-Key). */
  expect((await request(app).post("/api/v1/holds").send({})).status).toBe(400);

  expect((await signOut(cookie, TEST_API_ORIGIN)).status).toBe(204);
});

it("B6 item 9 the Stripe webhook is exempt and still works", async () => {
  const { cookie } = await signIn(await newUser());
  const payload = JSON.stringify({
    id: `evt_test_${randomUUID()}`,
    object: "event",
    type: "customer.created",
  });
  const signature = payments.stripe.webhooks.generateTestHeaderString({
    payload,
    secret: TEST_WEBHOOK_SECRET,
  });
  const webhook = () =>
    request(app)
      .post("/api/v1/webhooks/stripe")
      .set("Content-Type", "application/json")
      .set("Stripe-Signature", signature);

  expect((await webhook().send(payload)).body).toEqual({ received: true });
  const odd = await webhook().set("Cookie", cookie).set("Origin", "https://evil.example").send(payload);
  expect(odd.status).toBe(200);
});
