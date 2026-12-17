import { createDb } from "../index.ts";
import { localDatabaseUrl } from "../local-database.ts";

/* B2-AC5 (Q-047): the event load/holds.js runs against. Creates it, or puts it back to 100 tickets and no holds,
   so the load test can run again. Local only (R-MIG-9). */
const ID = "load-test";
const TICKETS = 100;
const startsAt = new Date("2027-06-01T18:00:00Z");
const venue = {
  id: ID,
  name: "Load test venue",
  address: "Testgata 1",
  city: "Oslo",
  postalCode: "0150",
  lat: 59.9,
  lng: 10.7,
  stepFree: true,
  hearingLoop: false,
  accessibleToilet: true,
  quietZone: false,
} as const;

const db = createDb(localDatabaseUrl("db:seed:load"));
await db.$transaction([
  db.organizer.upsert({ where: { id: ID }, create: { id: ID, name: "Load test" }, update: {} }),
  db.venue.upsert({ where: { id: ID }, create: venue, update: {} }),
  db.event.upsert({
    where: { id: ID },
    update: {},
    create: {
      id: ID,
      slug: ID,
      organizerId: ID,
      venueId: ID,
      city: "Oslo",
      title: "Load test",
      description: "500 buyers, 100 tickets.",
      category: "concert",
      coverImage: "/covers/load-test.jpg",
      coverAlt: "Load test",
      status: "on_sale",
      firstStartsAt: startsAt,
      minPriceAmount: 10000,
      dates: { create: { id: `${ID}-d1`, startsAt, endsAt: new Date("2027-06-01T21:00:00Z") } },
      tiers: {
        create: { id: `${ID}-t1`, position: 1, name: "General", priceAmount: 10000, quantity: TICKETS },
      },
    },
  }),
  db.idempotencyKey.deleteMany({ where: { scope: "create_hold", key: { startsWith: `${ID}-` } } }),
  db.hold.deleteMany({ where: { eventDateId: `${ID}-d1` } }),
  db.stock.upsert({
    where: { eventDateId_ticketTierId: { eventDateId: `${ID}-d1`, ticketTierId: `${ID}-t1` } },
    create: { eventDateId: `${ID}-d1`, ticketTierId: `${ID}-t1`, remaining: TICKETS },
    update: { remaining: TICKETS },
  }),
]);
await db.$disconnect();
console.log(`Load test event "${ID}": ${String(TICKETS)} tickets, no holds.`);
