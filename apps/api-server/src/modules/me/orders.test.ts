import type { OrderStatus } from "@tixora/shared";
import request from "supertest";
import { afterAll, expect, it } from "vitest";
import { createApp } from "../../app.ts";
import { testAuth } from "../../test/auth-settings.ts";
import { testDb } from "../../test/database.ts";
import { startFakeStripe } from "../../test/fake-stripe.ts";
import { sessionFixture } from "../../test/session-fixture.ts";
import { createStockFixture, removeStockFixture } from "../../test/stock-fixture.ts";

const db = testDb();
const stripe = await startFakeStripe();
const app = createApp(db, stripe.payments, testAuth());
const { newUser, signIn, removeUsers } = sessionFixture(db);
const f = await createStockFixture(db, [50]);
const tierId = f.tierIds[0] ?? "";

afterAll(async () => {
  await db.ticket.deleteMany({ where: { order: { eventDateId: f.dateId } } });
  await removeStockFixture(db, f);
  await removeUsers();
  await stripe.close();
  await db.$disconnect();
});

/* A signed-in user; verified unless said otherwise. */
async function user(verified = true) {
  const id = await newUser();
  if (verified) await db.user.update({ where: { id }, data: { emailVerifiedAt: new Date() } });
  return { email: `${id}@example.no`, cookie: (await signIn(id)).cookie };
}

/* An order straight in the database: a converted hold and one line, bought at `createdAt`. */
async function order(email: string, status: OrderStatus, createdAt: string) {
  const hold = await db.hold.create({
    data: { eventDateId: f.dateId, status: "converted", feeAmount: 0, expiresAt: new Date(createdAt) },
    select: { id: true },
  });
  const row = await db.order.create({
    data: {
      holdId: hold.id,
      eventDateId: f.dateId,
      status,
      subtotalAmount: 10_000,
      feeAmount: 0,
      totalAmount: 10_000,
      buyerName: "Kari Nordmann",
      buyerEmail: email,
      createdAt: new Date(createdAt),
      lines: { create: { ticketTierId: tierId, quantity: 1, unitPriceAmount: 10_000 } },
    },
    select: { id: true },
  });
  return row.id;
}

type Item = { order: { id: string }; event: { id: string }; tickets: { code: string; tierName: string }[] };
type Body = { items: Item[]; nextCursor: string | null };

/* Every page, two orders at a time. */
async function allPages(cookie: string): Promise<Item[]> {
  const items: Item[] = [];
  let cursor: string | null = "";
  while (cursor !== null) {
    const query: Record<string, string | number> = cursor === "" ? { limit: 2 } : { limit: 2, cursor };
    const res = await request(app).get("/api/v1/me/orders").query(query).set("Cookie", cookie);
    expect(res.status).toBe(200);
    const body = res.body as Body;
    items.push(...body.items);
    cursor = body.nextCursor;
  }
  return items;
}

it("B6-T6 an order stores the buyer email lower-cased", async () => {
  const hold = await request(app)
    .post("/api/v1/holds")
    .set("Idempotency-Key", `${f.id}-case-h`)
    .send({ eventId: f.eventId, dateId: f.dateId, lines: [{ tierId, quantity: 1 }] });
  const res = await request(app)
    .post("/api/v1/orders")
    .set("Idempotency-Key", `${f.id}-case-o`)
    .send({
      holdId: (hold.body as { id: string }).id,
      attendee: { name: "Kari", email: "Kari.N@Example.TEST" },
    });
  const id = (res.body as { order: { id: string } }).order.id;
  const stored = await db.order.findUniqueOrThrow({ where: { id }, select: { buyerEmail: true } });
  expect(stored.buyerEmail).toBe("kari.n@example.test");
});

it("B6-T6 GET /me/orders returns only the user's paid orders, newest first, on stable pages", async () => {
  const me = await user();
  const other = await user();
  const unverified = await user(false);
  const tie = "2027-01-03T10:00:00.123Z";
  const mine = [
    await order(me.email, "paid", "2027-01-04T10:00:00Z"),
    await order(me.email, "confirmed", tie),
    await order(me.email, "confirmed", tie),
    await order(me.email, "confirmed", "2027-01-01T10:00:00Z"),
  ];
  await order(me.email, "pending_payment", "2027-01-05T10:00:00Z");
  await order(me.email, "expired", "2027-01-05T10:00:00Z");
  const theirs = await order(other.email, "confirmed", "2027-01-02T10:00:00Z");
  await order(`guest-${f.id}@example.no`, "confirmed", "2027-01-02T10:00:00Z");
  await order(unverified.email, "confirmed", "2027-01-02T10:00:00Z");
  await db.ticket.create({
    data: {
      orderId: mine[3] ?? "",
      ticketTierId: tierId,
      seatNumber: 1,
      code: `${f.id}-1`,
      holderName: "Kari",
    },
  });

  /* The two orders bought at the same moment come in ID order, descending. */
  const expected = [mine[0], ...[mine[1], mine[2]].sort().reverse(), mine[3]];
  const items = await allPages(me.cookie);
  expect(items.map((i) => i.order.id)).toEqual(expected);
  expect(items.every((i) => i.event.id === f.eventId)).toBe(true);
  expect(items.at(-1)?.tickets).toEqual([expect.objectContaining({ code: `${f.id}-1`, tierName: "Tier 1" })]);

  expect((await allPages(other.cookie)).map((i) => i.order.id)).toEqual([theirs]);
  expect(await allPages(unverified.cookie)).toEqual([]);
  expect((await request(app).get("/api/v1/me/orders")).status).toBe(401);
});
