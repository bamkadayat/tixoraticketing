import { createDb } from "../index.ts";
import { demoSeedUrl } from "../local-database.ts";
import { fjordEvents } from "./fjord.ts";
import { nordlysEvents } from "./nordlys.ts";
import { organizers, venues } from "./places.ts";
import type { EventRow } from "./rows.ts";
import { demoOrganizerLink, demoUsers } from "./users.ts";

/* The mock's organizers, venues and 12 events, with the same IDs and slugs (B1-AC1). Writes nothing that
   already exists, so it can run again. No orders: My tickets stays on the mock until M5 (Q-045).
   The demo accounts (Q-053) are added the same way. */
const events = [...nordlysEvents, ...fjordEvents];
const HOUR_MS = 3_600_000;
const DEFAULT_PUBLISHED_AT = "2026-10-01T09:00:00Z";

const ore = (nok: number) => nok * 100;

function eventRecord(row: EventRow) {
  const venue = venues.find((v) => v.id === row.venueId);
  if (venue === undefined) throw new Error(`Unknown venue ${row.venueId}`);
  return {
    id: row.id,
    slug: row.slug,
    organizerId: row.organizerId,
    venueId: venue.id,
    city: venue.city,
    title: row.title,
    description: `${row.title} at ${venue.name}, ${venue.city}.`,
    category: row.category,
    genre: row.genre ?? null,
    highlights: ["Doors open one hour before start", "Tickets on your phone"],
    coverImage: `/covers/${row.slug}.jpg`,
    coverAlt: row.coverAlt,
    status: row.status,
    publishedAt: row.status === "draft" ? null : (row.publishedAt ?? DEFAULT_PUBLISHED_AT),
    ageLimit: row.ageLimit ?? null,
    /* List columns (schema.prisma): the first start, the cheapest tier and the tickets sold. */
    firstStartsAt: row.starts.reduce((a, b) => (a < b ? a : b)),
    minPriceAmount: Math.min(...row.tiers.map(([, nok]) => ore(nok))),
    ticketsSold: row.tiers.reduce((sum, [, , , sold]) => sum + sold, 0),
  };
}

const dateId = (row: EventRow, i: number) => `${row.slug}-d${String(i + 1)}`;
const tierId = (row: EventRow, i: number) => `${row.slug}-t${String(i + 1)}`;

const dateRecords = (row: EventRow) =>
  row.starts.map((startsAt, i) => ({
    id: dateId(row, i),
    eventId: row.id,
    startsAt,
    endsAt: new Date(Date.parse(startsAt) + 3 * HOUR_MS),
  }));

const tierRecords = (row: EventRow) =>
  row.tiers.map(([name, nok, quantity], i) => ({
    id: tierId(row, i),
    eventId: row.id,
    position: i + 1,
    name,
    priceAmount: ore(nok),
    quantity,
  }));

/* ADR-002: one stock row per date and tier, starting at the tier's quantity minus what the mock sold. */
const stockRecords = (row: EventRow) =>
  row.starts.flatMap((_, d) =>
    row.tiers.map(([, , quantity, sold], t) => ({
      eventDateId: dateId(row, d),
      ticketTierId: tierId(row, t),
      remaining: quantity - sold,
    })),
  );

const db = createDb(demoSeedUrl());
const skipDuplicates = true;
const counts = await db.$transaction([
  db.organizer.createMany({ data: organizers, skipDuplicates }),
  db.venue.createMany({ data: [...venues], skipDuplicates }),
  db.event.createMany({ data: events.map(eventRecord), skipDuplicates }),
  db.eventDate.createMany({ data: events.flatMap(dateRecords), skipDuplicates }),
  db.ticketTier.createMany({ data: events.flatMap(tierRecords), skipDuplicates }),
  db.stock.createMany({ data: events.flatMap(stockRecords), skipDuplicates }),
  db.user.createMany({ data: demoUsers, skipDuplicates }),
  /* Links the demo organizer only while the organizer has no account; never takes one over. */
  db.organizer.updateMany({
    where: { id: demoOrganizerLink.organizerId, userId: null },
    data: { userId: demoOrganizerLink.userId },
  }),
]);
await db.$disconnect();
console.log(`Seeded (new rows per table): ${counts.map((c) => c.count).join(", ")}`);
