import type { Event, TicketTier } from "@tixora/shared";

/* [name, price in NOK, quantity, sold] */
type TierRow = [string, number, number, number];

export type EventRow = Pick<Event, "slug" | "title" | "category" | "venue" | "status" | "organizerId"> & {
  genre?: string;
  coverAlt: string;
  /* Defaults to 1 October 2026 for published events; drafts have none. */
  publishedAt?: string;
  ageLimit?: number;
  /* UTC start times; each date lasts three hours. */
  starts: string[];
  tiers: TierRow[];
};

const HOUR_MS = 3_600_000;

/* Builds a full Event from a short fixture row, so the fixture list stays readable. */
export function event(row: EventRow, index: number): Event {
  const tiers = row.tiers.map(([name, nok, quantity, sold], i): TicketTier => ({
    id: `${row.slug}-t${String(i + 1)}`,
    name,
    price: { amount: nok * 100, currency: "NOK" },
    quantity,
    sold,
  }));
  const left = tiers.reduce((sum, t) => sum + t.quantity - t.sold, 0);
  return {
    id: `e${String(index + 1)}`,
    slug: row.slug,
    title: row.title,
    description: `${row.title} at ${row.venue.name}, ${row.venue.city}.`,
    category: row.category,
    ...(row.genre === undefined ? {} : { genre: row.genre }),
    highlights: ["Doors open one hour before start", "Tickets on your phone"],
    coverImage: `/covers/${row.slug}.jpg`,
    coverAlt: row.coverAlt,
    venue: row.venue,
    dates: row.starts.map((startsAt, i) => ({
      id: `${row.slug}-d${String(i + 1)}`,
      startsAt,
      endsAt: new Date(Date.parse(startsAt) + 3 * HOUR_MS).toISOString().replace(".000Z", "Z"),
      remaining: left,
    })),
    tiers,
    organizerId: row.organizerId,
    status: row.status,
    ...(row.status === "draft" ? {} : { publishedAt: row.publishedAt ?? "2026-10-01T09:00:00Z" }),
    ...(row.ageLimit === undefined ? {} : { ageLimit: row.ageLimit }),
    timeZone: "Europe/Oslo",
    currency: "NOK",
  };
}
