import { randomUUID } from "node:crypto";
import request from "supertest";
import { afterAll, afterEach, expect, it } from "vitest";
import { createApp } from "../../../app.ts";
import { testAuth } from "../../../test/auth-settings.ts";
import { testDb } from "../../../test/database.ts";
import { startFakeStripe, TEST_WEBHOOK_SECRET } from "../../../test/fake-stripe.ts";
import { createStockFixture, removeStockFixture, type StockFixture } from "../../../test/stock-fixture.ts";

/* Webhooks are signed here with a dummy secret; requests sent with Promise.all run as concurrent transactions. */
const db = testDb();
const fake = await startFakeStripe();
const app = createApp(db, fake.payments, testAuth());
const fixtures: StockFixture[] = [];

afterEach(async () => {
  for (const f of fixtures.splice(0)) await removeStockFixture(db, f);
});
afterAll(async () => {
  await fake.close();
  await db.$disconnect();
});

async function fixture(remaining: number[]) {
  const f = await createStockFixture(db, remaining);
  fixtures.push(f);
  return f;
}

/* A hold and a pending order for `quantity` tickets of the first tier. */
async function pendingOrder(f: StockFixture, key: string, quantity: number) {
  const lines = [{ tierId: f.tierIds[0] ?? "", quantity }];
  const hold = await request(app)
    .post("/api/v1/holds")
    .set("Idempotency-Key", `${f.id}-${key}-h`)
    .send({ eventId: f.eventId, dateId: f.dateId, lines });
  const holdId = (hold.body as { id: string }).id;
  const res = await request(app)
    .post("/api/v1/orders")
    .set("Idempotency-Key", `${f.id}-${key}-o`)
    .send({ holdId, attendee: { name: "Kari Nordmann", email: "kari@example.test" } });
  const { order } = res.body as { order: { id: string; total: { amount: number } } };
  return { holdId, orderId: order.id, total: order.total.amount };
}

const paidEvent = (orderId: string, total: number) =>
  JSON.stringify({
    id: `evt_test_${randomUUID()}`,
    object: "event",
    type: "checkout.session.completed",
    data: {
      object: {
        id: `cs_test_${randomUUID()}`,
        object: "checkout.session",
        client_reference_id: orderId,
        metadata: { orderId },
        payment_status: "paid",
        amount_total: total,
        currency: "nok",
        payment_intent: `pi_test_${randomUUID()}`,
      },
    },
  });

const sign = (payload: string, secret = TEST_WEBHOOK_SECRET) =>
  fake.payments.stripe.webhooks.generateTestHeaderString({ payload, secret });

const send = (payload: string, signature?: string) => {
  const req = request(app).post("/api/v1/webhooks/stripe").set("Content-Type", "application/json");
  return (signature === undefined ? req : req.set("Stripe-Signature", signature)).send(payload);
};

const stateOf = async (orderId: string, holdId: string) => ({
  order: (await db.order.findUnique({ where: { id: orderId }, select: { status: true } }))?.status,
  hold: (await db.hold.findUnique({ where: { id: holdId }, select: { status: true } }))?.status,
  events: await db.stripeEvent.count({ where: { orderId } }),
  jobs: (await db.job.findMany({ where: { orderId }, select: { type: true } })).map((j) => j.type),
});

it("B4-T1 rejects a webhook with a bad signature and ignores a duplicate one", async () => {
  const f = await fixture([5]);
  const { holdId, orderId, total } = await pendingOrder(f, "a", 2);
  const payload = paidEvent(orderId, total);
  const tampered = payload.replace(`"amount_total":${String(total)}`, '"amount_total":1');
  const rejected = await Promise.all([
    send(payload, sign(payload, "whsec_test_someone_else")),
    send(tampered, sign(payload)),
    send(payload),
  ]);

  expect(rejected.map((r) => r.status)).toEqual([400, 400, 400]);
  expect(await stateOf(orderId, holdId)).toEqual({
    order: "pending_payment",
    hold: "active",
    events: 0,
    jobs: [],
  });

  const replies = await Promise.all(Array.from({ length: 5 }, () => send(payload, sign(payload))));
  expect(replies.map((r) => r.status)).toEqual([200, 200, 200, 200, 200]);
  expect(await stateOf(orderId, holdId)).toEqual({
    order: "confirmed",
    hold: "converted",
    events: 1,
    jobs: ["issue_tickets"],
  });
  expect((await db.stock.findFirst({ where: { eventDateId: f.dateId } }))?.remaining).toBe(3);
});

it("B4-T3 a payment after the hold expired takes the stock again, or refunds when it is sold out", async () => {
  const f = await fixture([3]);
  const late = await pendingOrder(f, "late", 1);
  const tooLate = await pendingOrder(f, "too-late", 2);
  await request(app).delete(`/api/v1/holds/${late.holdId}`);
  await request(app).delete(`/api/v1/holds/${tooLate.holdId}`);
  await pendingOrder(f, "other", 2);

  const payloads = [paidEvent(late.orderId, late.total), paidEvent(tooLate.orderId, tooLate.total)];
  const twice = [...payloads, ...payloads].map((p) => send(p, sign(p)));
  expect((await Promise.all(twice)).map((r) => r.status)).toEqual([200, 200, 200, 200]);

  expect(await stateOf(late.orderId, late.holdId)).toEqual({
    order: "confirmed",
    hold: "converted",
    events: 1,
    jobs: ["issue_tickets"],
  });
  expect(await stateOf(tooLate.orderId, tooLate.holdId)).toEqual({
    order: "failed",
    hold: "released",
    events: 1,
    jobs: ["refund_order"],
  });
  expect((await db.stock.findFirst({ where: { eventDateId: f.dateId } }))?.remaining).toBe(0);
});
