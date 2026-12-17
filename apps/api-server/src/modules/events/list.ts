import { Prisma, type Db } from "@tixora/db";
import type { Event, EventFilters, Page, PageQuery } from "@tixora/shared";
import { decodeCursor, encodeCursor, type Cursor, type Sort } from "./cursor.ts";
import { eventSelect, toEvent } from "./event-shape.ts";

type PageRow = { id: string; first_starts_at: Date; min_price_amount: number; tickets_sold: number };

/* R-DB-2: the only SQL a sort can choose. Each matches an events_listed_* index ending in id (keyset). */
const SORTS = {
  date: {
    order: Prisma.sql`e.first_starts_at, e.id`,
    after: (c: Cursor) => Prisma.sql`(e.first_starts_at, e.id) > (${c.v}::timestamptz, ${c.id})`,
    value: (row: PageRow) => row.first_starts_at.toISOString(),
  },
  price: {
    order: Prisma.sql`e.min_price_amount, e.id`,
    after: (c: Cursor) => Prisma.sql`(e.min_price_amount, e.id) > (${c.v}::int, ${c.id})`,
    value: (row: PageRow) => row.min_price_amount,
  },
  popularity: {
    order: Prisma.sql`e.tickets_sold DESC, e.id DESC`,
    after: (c: Cursor) => Prisma.sql`(e.tickets_sold, e.id) < (${c.v}::int, ${c.id})`,
    value: (row: PageRow) => row.tickets_sold,
  },
} satisfies Record<Sort, unknown>;

/* `%`, `_` and `\` in the search are literal characters, not ILIKE wildcards. */
const containing = (q: string) => `%${q.replace(/[\\%_]/g, "\\$&")}%`;

/* R-DB-9: full-text for whole words, ILIKE for the mock's substring match (trigram indexes), and trigram word
   similarity for typos. Title, genre and venue name, like the mock. */
function searchFilter(q: string): Prisma.Sql {
  const like = containing(q);
  return Prisma.sql`(e.search @@ websearch_to_tsquery('simple', ${q})
    OR e.title ILIKE ${like} OR e.genre ILIKE ${like} OR ${q} <% e.title
    OR e.venue_id IN (SELECT id FROM venues WHERE name ILIKE ${like}))`;
}

/* Q-005: dates compare as Oslo calendar days; an event matches when any of its dates is in range. */
function dateFilter(from: string | undefined, to: string | undefined): Prisma.Sql {
  const bounds = [Prisma.sql`d.event_id = e.id`];
  if (from !== undefined)
    bounds.push(Prisma.sql`d.starts_at >= ${from}::date::timestamp AT TIME ZONE 'Europe/Oslo'`);
  if (to !== undefined)
    bounds.push(Prisma.sql`d.starts_at < (${to}::date + 1)::timestamp AT TIME ZONE 'Europe/Oslo'`);
  return Prisma.sql`EXISTS (SELECT 1 FROM event_dates d WHERE ${Prisma.join(bounds, " AND ")})`;
}

function filters(f: EventFilters, after: Cursor | undefined): Prisma.Sql[] {
  /* Explore shows only events people can buy or have just sold out, like the mock. */
  const where = [Prisma.sql`e.status IN ('on_sale', 'sold_out')`];
  if (f.q !== undefined) where.push(searchFilter(f.q));
  if (f.category !== undefined) where.push(Prisma.sql`e.category = ${f.category}::category`);
  if (f.city !== undefined) where.push(Prisma.sql`e.city = ${f.city}::city`);
  if (f.from !== undefined || f.to !== undefined) where.push(dateFilter(f.from, f.to));
  if (f.maxPrice !== undefined) where.push(Prisma.sql`e.min_price_amount <= ${f.maxPrice}`);
  if (f.stepFree === true) where.push(Prisma.sql`v.step_free`);
  if (f.hearingLoop === true) where.push(Prisma.sql`v.hearing_loop`);
  if (f.quiet === true) where.push(Prisma.sql`v.quiet_zone`);
  if (after !== undefined) where.push(SORTS[f.sort].after(after));
  return where;
}

/* One query picks the page's IDs (limit + 1 shows whether more follow, no COUNT or OFFSET, R-DB-6), then one
   Prisma call loads those events in a fixed number of queries, kept in page order. */
export async function listEvents(db: Db, f: EventFilters, page: PageQuery): Promise<Page<Event>> {
  const sort = SORTS[f.sort];
  const after = page.cursor === undefined ? undefined : decodeCursor(page.cursor, f.sort);
  const rows = await db.$queryRaw<PageRow[]>`
    SELECT e.id, e.first_starts_at, e.min_price_amount, e.tickets_sold
    FROM events e JOIN venues v ON v.id = e.venue_id
    WHERE ${Prisma.join(filters(f, after), " AND ")}
    ORDER BY ${sort.order}
    LIMIT ${page.limit + 1}`;
  const pageRows = rows.slice(0, page.limit);
  const events = await db.event.findMany({
    where: { id: { in: pageRows.map((r) => r.id) } },
    select: eventSelect,
  });
  const byId = new Map(events.map((e) => [e.id, e]));
  const items = pageRows.flatMap((r) => {
    const event = byId.get(r.id);
    return event === undefined ? [] : [toEvent(event)];
  });
  const last = pageRows.at(-1);
  const more = rows.length > page.limit && last !== undefined;
  return { items, nextCursor: more ? encodeCursor({ s: f.sort, v: sort.value(last), id: last.id }) : null };
}
