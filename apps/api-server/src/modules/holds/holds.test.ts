import { releaseExpiredBatch } from "@tixora/db";
import request from "supertest";
import { afterAll, afterEach, expect, it } from "vitest";
import { createApp } from "../../app.ts";
import { testAuth } from "../../test/auth-settings.ts";
import { testDb } from "../../test/database.ts";
import { unusedPayments } from "../../test/fake-stripe.ts";
import { createStockFixture, removeStockFixture, type StockFixture } from "../../test/stock-fixture.ts";

/* Every test fires its requests at once with Promise.all. They run on separate pool connections, so Postgres
   sees real concurrent transactions (R-TEST-10). */
const db = testDb();
const app = createApp(db, unusedPayments(), testAuth());
const fixtures: StockFixture[] = [];

afterEach(async () => {
  for (const f of fixtures.splice(0)) await removeStockFixture(db, f);
});
afterAll(async () => {
  await db.$disconnect();
});

async function fixture(remaining: number[]) {
  const f = await createStockFixture(db, remaining);
  fixtures.push(f);
  return f;
}

const hold = (f: StockFixture, key: string, lines: { tierId: string; quantity: number }[]) =>
  request(app)
    .post("/api/v1/holds")
    .set("Idempotency-Key", `${f.id}-${key}`)
    .send({ eventId: f.eventId, dateId: f.dateId, lines });

const remaining = async (f: StockFixture) =>
  (await db.stock.findMany({ where: { eventDateId: f.dateId }, orderBy: { ticketTierId: "asc" } })).map(
    (s) => s.remaining,
  );

it("B2-T1 never sells more than the remaining stock, and a hold is all or nothing", async () => {
  const single = await fixture([5]);
  const tier = single.tierIds[0] ?? "";
  const buyers = Array.from({ length: 20 }, (_, i) =>
    hold(single, `b${String(i)}`, [{ tierId: tier, quantity: 1 }]),
  );
  const statuses = (await Promise.all(buyers)).map((r) => r.status);

  expect(statuses.filter((s) => s === 201)).toHaveLength(5);
  expect(statuses.filter((s) => s === 409)).toHaveLength(15);
  expect(await remaining(single)).toEqual([0]);
  expect(
    await db.holdLine.aggregate({
      where: { hold: { eventDateId: single.dateId } },
      _sum: { quantity: true },
    }),
  ).toEqual({ _sum: { quantity: 5 } });

  const pair = await fixture([3, 1]);
  const lines = pair.tierIds.map((tierId) => ({ tierId, quantity: 1 }));
  const pairs = await Promise.all(Array.from({ length: 4 }, (_, i) => hold(pair, `p${String(i)}`, lines)));

  expect(pairs.filter((r) => r.status === 201)).toHaveLength(1);
  expect(pairs.filter((r) => r.status === 409).map((r) => (r.body as { code: string }).code)).toEqual([
    "SOLD_OUT",
    "SOLD_OUT",
    "SOLD_OUT",
  ]);
  expect(await remaining(pair)).toEqual([2, 0]);
});

it("B2-T3 returns the same hold for the same Idempotency-Key, also when sent at once", async () => {
  const f = await fixture([10]);
  const lines = [{ tierId: f.tierIds[0] ?? "", quantity: 2 }];
  const replies = await Promise.all(Array.from({ length: 5 }, () => hold(f, "same", lines)));

  expect(replies.map((r) => r.status).sort()).toEqual([200, 200, 200, 200, 201]);
  expect(new Set(replies.map((r) => (r.body as { id: string }).id)).size).toBe(1);
  expect(await db.hold.count({ where: { eventDateId: f.dateId } })).toBe(1);
  expect(await remaining(f)).toEqual([8]);

  const other = await hold(f, "same", [{ tierId: f.tierIds[0] ?? "", quantity: 1 }]);
  expect(other.status).toBe(409);
  expect(other.body).toMatchObject({ code: "CONFLICT" });
  expect(await remaining(f)).toEqual([8]);
});

it("B2-T2 an expired hold releases its stock exactly once, even when the job and a read race", async () => {
  const f = await fixture([10]);
  const created = await hold(f, "expired", [{ tierId: f.tierIds[0] ?? "", quantity: 3 }]);
  const id = (created.body as { id: string }).id;
  await db.hold.update({ where: { id }, data: { expiresAt: new Date(Date.now() - 60_000) } });
  expect(await remaining(f)).toEqual([7]);

  const api = request(app);
  const race = await Promise.all([
    ...Array.from({ length: 3 }, () => releaseExpiredBatch(db, 500)),
    ...Array.from({ length: 3 }, () => api.get(`/api/v1/holds/${id}`)),
    ...Array.from({ length: 3 }, () => api.delete(`/api/v1/holds/${id}`)),
    ...Array.from({ length: 3 }, () => api.get(`/api/v1/events/${f.eventId}`)),
  ]);
  const replies = race.filter((r) => typeof r !== "number");

  expect(replies.map((r) => r.status).sort()).toEqual([200, 200, 200, 204, 204, 204, 410, 410, 410]);
  expect(await remaining(f)).toEqual([10]);
  expect(await db.hold.findUnique({ where: { id }, select: { status: true } })).toEqual({
    status: "released",
  });
  const event = await api.get(`/api/v1/events/${f.eventId}`);
  expect((event.body as { dates: { remaining: number }[] }).dates[0]?.remaining).toBe(10);
});
