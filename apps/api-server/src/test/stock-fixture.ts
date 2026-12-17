import { randomUUID } from "node:crypto";
import type { Db } from "@tixora/db";

export type StockFixture = { id: string; eventId: string; dateId: string; tierIds: string[] };

/* An on-sale event with one date and one tier per entry of `remaining`, all under a fresh ID prefix, so tests
   running at the same time never share rows. Idempotency keys in a test start with the same prefix. */
export async function createStockFixture(db: Db, remaining: number[]): Promise<StockFixture> {
  const id = `t-${randomUUID().slice(0, 8)}`;
  const tierIds = remaining.map((_, i) => `${id}-t${String(i + 1)}`);
  const startsAt = new Date("2027-06-01T18:00:00Z");
  await db.organizer.create({ data: { id, name: "Test organizer" } });
  await db.venue.create({
    data: {
      id,
      name: "Test venue",
      address: "Testgata 1",
      city: "Oslo",
      postalCode: "0150",
      lat: 59.9,
      lng: 10.7,
      stepFree: true,
      hearingLoop: false,
      accessibleToilet: true,
      quietZone: false,
    },
  });
  await db.event.create({
    data: {
      id,
      slug: id,
      organizerId: id,
      venueId: id,
      city: "Oslo",
      title: "Test",
      description: "Test",
      category: "concert",
      coverImage: "/t.jpg",
      coverAlt: "Test",
      status: "on_sale",
      firstStartsAt: startsAt,
      minPriceAmount: 10000,
      dates: { create: { id, startsAt, endsAt: new Date("2027-06-01T21:00:00Z") } },
      tiers: {
        create: tierIds.map((tierId, i) => ({
          id: tierId,
          position: i + 1,
          name: `Tier ${String(i + 1)}`,
          priceAmount: 10000,
          quantity: remaining[i] ?? 0,
        })),
      },
    },
  });
  await db.stock.createMany({
    data: tierIds.map((tierId, i) => ({
      eventDateId: id,
      ticketTierId: tierId,
      remaining: remaining[i] ?? 0,
    })),
  });
  return { id, eventId: id, dateId: id, tierIds };
}

/* Removes everything the fixture and the test made. Lines go with their orders and holds; dates, tiers and stock with
   their event (onDelete: Cascade). */
export async function removeStockFixture(db: Db, f: StockFixture): Promise<void> {
  await db.idempotencyKey.deleteMany({ where: { key: { startsWith: f.id } } });
  const orders = await db.order.findMany({ where: { eventDateId: f.dateId }, select: { id: true } });
  const orderIds = orders.map((o) => o.id);
  await db.stripeEvent.deleteMany({ where: { orderId: { in: orderIds } } });
  await db.job.deleteMany({ where: { orderId: { in: orderIds } } });
  await db.order.deleteMany({ where: { eventDateId: f.dateId } });
  await db.hold.deleteMany({ where: { eventDateId: f.dateId } });
  await db.event.delete({ where: { id: f.eventId } });
  await db.venue.delete({ where: { id: f.id } });
  await db.organizer.delete({ where: { id: f.id } });
}
