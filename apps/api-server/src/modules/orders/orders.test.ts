import request from "supertest";
import { afterAll, afterEach, expect, it } from "vitest";
import { createApp } from "../../app.ts";
import { testAuth } from "../../test/auth-settings.ts";
import { testDb } from "../../test/database.ts";
import { startFakeStripe } from "../../test/fake-stripe.ts";
import { createStockFixture, removeStockFixture, type StockFixture } from "../../test/stock-fixture.ts";

/* Requests sent with Promise.all run on separate pool connections: real concurrent transactions. Stripe is the
   fake server, reached through the real SDK (B3). */
const db = testDb();
const stripe = await startFakeStripe();
const app = createApp(db, stripe.payments, testAuth());
const fixtures: StockFixture[] = [];
const attendee = { name: "Kari Nordmann", email: "kari@example.test" };

afterEach(async () => {
  for (const f of fixtures.splice(0)) await removeStockFixture(db, f);
});
afterAll(async () => {
  await stripe.close();
  await db.$disconnect();
});

async function fixture(remaining: number[]) {
  const f = await createStockFixture(db, remaining);
  fixtures.push(f);
  return f;
}

async function hold(f: StockFixture, key: string, lines: { tierId: string; quantity: number }[]) {
  const res = await request(app)
    .post("/api/v1/holds")
    .set("Idempotency-Key", `${f.id}-${key}`)
    .send({ eventId: f.eventId, dateId: f.dateId, lines });
  return (res.body as { id: string }).id;
}

const order = (f: StockFixture, key: string, body: object) =>
  request(app).post("/api/v1/orders").set("Idempotency-Key", `${f.id}-${key}`).send(body);

type Created = { order: { id: string; total: { amount: number } }; checkoutUrl: string };

it("B3-T1 the same Idempotency-Key returns the same order and creates one Checkout session", async () => {
  const f = await fixture([10]);
  const tierId = f.tierIds[0] ?? "";
  const holdId = await hold(f, "h1", [{ tierId, quantity: 2 }]);
  const replies = await Promise.all(Array.from({ length: 5 }, () => order(f, "same", { holdId, attendee })));

  expect(replies.map((r) => r.status).sort()).toEqual([200, 200, 200, 200, 201]);
  const bodies = replies.map((r) => r.body as Created);
  const orderId = bodies[0]?.order.id ?? "";
  expect(new Set(bodies.map((b) => `${b.order.id} ${b.checkoutUrl}`)).size).toBe(1);
  expect(await db.order.count({ where: { holdId } })).toBe(1);
  expect(stripe.sessionsFor(orderId)).toHaveLength(1);

  /* Stripe makes the session, but its answer comes too late: the retry gets that same session. */
  const second = await hold(f, "h2", [{ tierId, quantity: 1 }]);
  stripe.timeOutNext();
  const failed = await order(f, "timeout", { holdId: second, attendee });
  expect(failed.status).toBe(503);
  expect(failed.body).toMatchObject({ code: "PAYMENT_UNAVAILABLE" });
  const retry = await order(f, "timeout", { holdId: second, attendee });
  expect(retry.status).toBe(200);
  const retried = retry.body as Created;
  expect(stripe.sessionsFor(retried.order.id)).toHaveLength(1);
  expect(await db.order.count({ where: { holdId: second } })).toBe(1);
});

it("B3-T2 the session's amounts come from the database, not the request", async () => {
  const f = await fixture([5, 5]);
  const [vip = "", standard = ""] = f.tierIds;
  await db.ticketTier.update({ where: { id: vip }, data: { priceAmount: 34_900 } });
  await db.ticketTier.update({ where: { id: standard }, data: { priceAmount: 12_500 } });
  const lines = [
    { tierId: vip, quantity: 2 },
    { tierId: standard, quantity: 1 },
  ];
  const holdId = await hold(f, "h", lines);
  const quote = await request(app)
    .post("/api/v1/quotes")
    .send({ eventId: f.eventId, dateId: f.dateId, lines });
  const { total, fee } = quote.body as { total: { amount: number }; fee: { amount: number } };

  const forged = { amount: 100, currency: "NOK" };
  const res = await order(f, "o", { holdId, attendee, total: forged, fee: forged, lines, unitAmount: 1 });
  expect(res.status).toBe(201);
  const created = res.body as Created;
  const [session] = stripe.sessionsFor(created.order.id);
  const items = session === undefined ? [] : stripe.lineItems(session);

  expect(items.map((i) => [i.currency, i.unitAmount, i.quantity])).toEqual([
    ["nok", 34_900, 2],
    ["nok", 12_500, 1],
    ["nok", fee.amount, 1],
  ]);
  expect(items.reduce((sum, i) => sum + i.unitAmount * i.quantity, 0)).toBe(total.amount);
  expect(created.order.total.amount).toBe(total.amount);
});
