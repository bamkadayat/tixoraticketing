import type { Prisma } from "@tixora/db";
import type { Event } from "@tixora/shared";

/* Only the columns the shared Event returns (R-DB-7). Prisma loads each relation with one query, so a page
   of events costs the same few queries however long it is. */
export const eventSelect = {
  id: true,
  slug: true,
  title: true,
  description: true,
  category: true,
  genre: true,
  highlights: true,
  coverImage: true,
  coverAlt: true,
  status: true,
  publishedAt: true,
  ageLimit: true,
  currency: true,
  organizerId: true,
  venue: {
    select: {
      id: true,
      name: true,
      address: true,
      city: true,
      postalCode: true,
      lat: true,
      lng: true,
      stepFree: true,
      hearingLoop: true,
      accessibleToilet: true,
      quietZone: true,
      accessibilityNotes: true,
    },
  },
  dates: {
    orderBy: { startsAt: "asc" },
    select: {
      id: true,
      doorsAt: true,
      startsAt: true,
      endsAt: true,
      stock: { select: { ticketTierId: true, remaining: true } },
    },
  },
  tiers: {
    orderBy: { position: "asc" },
    select: { id: true, name: true, priceAmount: true, quantity: true, salesStart: true, salesEnd: true },
  },
} satisfies Prisma.EventSelect;

type EventRow = Prisma.EventGetPayload<{ select: typeof eventSelect }>;

/* UTC without milliseconds, like the mock: "2027-01-16T19:00:00Z" (Q-006). */
const iso = (date: Date) => date.toISOString().replace(".000Z", "Z");
const optional = <K extends string, V>(key: K, value: V | null) =>
  (value === null ? {} : { [key]: value }) as Partial<Record<K, V>>;

/* A tier's sold count is its quantity minus what is left on its busiest date, so a multi-day tier matches the
   mock's single number. */
function soldOf(row: EventRow, tierId: string, quantity: number): number {
  const remaining = row.dates.flatMap((d) =>
    d.stock.filter((s) => s.ticketTierId === tierId).map((s) => s.remaining),
  );
  return remaining.length === 0 ? 0 : quantity - Math.min(...remaining);
}

export function toEvent(row: EventRow): Event {
  const { venue } = row;
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    description: row.description,
    category: row.category,
    ...optional("genre", row.genre),
    highlights: row.highlights,
    coverImage: row.coverImage,
    coverAlt: row.coverAlt,
    venue: {
      id: venue.id,
      name: venue.name,
      address: venue.address,
      city: venue.city,
      postalCode: venue.postalCode,
      lat: venue.lat,
      lng: venue.lng,
      accessibility: {
        stepFree: venue.stepFree,
        hearingLoop: venue.hearingLoop,
        accessibleToilet: venue.accessibleToilet,
        quietZone: venue.quietZone,
        ...optional("notes", venue.accessibilityNotes),
      },
    },
    dates: row.dates.map((d) => ({
      id: d.id,
      ...optional("doorsAt", d.doorsAt && iso(d.doorsAt)),
      startsAt: iso(d.startsAt),
      endsAt: iso(d.endsAt),
      remaining: d.stock.reduce((sum, s) => sum + s.remaining, 0),
    })),
    tiers: row.tiers.map((t) => ({
      id: t.id,
      name: t.name,
      price: { amount: t.priceAmount, currency: row.currency },
      quantity: t.quantity,
      sold: soldOf(row, t.id, t.quantity),
      ...optional("salesStart", t.salesStart && iso(t.salesStart)),
      ...optional("salesEnd", t.salesEnd && iso(t.salesEnd)),
    })),
    organizerId: row.organizerId,
    status: row.status,
    ...optional("publishedAt", row.publishedAt && iso(row.publishedAt)),
    ...optional("ageLimit", row.ageLimit),
    /* The contract has one time zone (Q-006); the column exists for later. */
    timeZone: "Europe/Oslo",
    currency: row.currency,
  };
}
