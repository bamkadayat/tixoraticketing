import { createDb, type Db } from "../index.ts";
import { localDatabaseUrl } from "../local-database.ts";

/* R-DB-10: extra events to measure list and search queries on (docs/engineering/db-patterns.md).
   2,000 for now; raise this one number to grow the seed. The SQL is fixed: the counts are parameters. */
const EVENT_COUNT = 2_000;
const VENUE_COUNT = 100;
const ORGANIZER_COUNT = 10;
/* Every run makes the same random choices. */
const RANDOM_SEED = 0.42;

/* The client inside an interactive transaction. */
type Tx = Parameters<Parameters<Db["$transaction"]>[0]>[0];

async function insertPlaces(tx: Tx) {
  await tx.$executeRaw`
    INSERT INTO organizers (id, name)
    SELECT 'large-o' || n, 'Organizer ' || n FROM generate_series(1, ${ORGANIZER_COUNT}::int) n
    ON CONFLICT DO NOTHING`;
  await tx.$executeRaw`
    INSERT INTO venues (id, name, address, city, postal_code, lat, lng,
                        step_free, hearing_loop, accessible_toilet, quiet_zone)
    SELECT 'large-v' || n,
           (ARRAY['Kulturhus', 'Scene', 'Hall', 'Kjeller', 'Brygge'])[1 + floor(random() * 5)::int] || ' ' || n,
           'Storgata ' || n,
           (enum_range(NULL::city))[1 + floor(random() * 5)::int],
           lpad(n::text, 4, '0'), 58 + random() * 12, 5 + random() * 14,
           random() < 0.7, random() < 0.4, random() < 0.7, random() < 0.3
    FROM generate_series(1, ${VENUE_COUNT}::int) n
    ON CONFLICT DO NOTHING`;
}

/* Statuses by n: 85% on sale, 5% each sold out, ended and draft. Starts spread over two years. */
async function insertEvents(tx: Tx) {
  await tx.$executeRaw`
    INSERT INTO events (id, slug, organizer_id, venue_id, city, title, description, category, genre,
                        cover_image, cover_alt, status, published_at, first_starts_at, min_price_amount,
                        tickets_sold)
    SELECT 'large-' || n, 'large-event-' || n, 'large-o' || (1 + n % ${ORGANIZER_COUNT}::int), v.id, v.city,
           t.title, t.title || ' at ' || v.name || '.',
           (enum_range(NULL::category))[1 + floor(random() * 6)::int],
           (ARRAY['Jazz', 'Indie', 'Techno', 'Folk', 'Classical', NULL])[1 + floor(random() * 6)::int],
           '/covers/large.jpg', 'A crowd in front of a stage',
           s.status, '2026-10-01T09:00:00Z',
           date_trunc('hour', timestamptz '2027-01-01T00:00:00Z' + random() * interval '730 days'),
           (10 + floor(random() * 140)::int) * 1000,
           CASE WHEN s.status = 'sold_out' THEN 1000 ELSE floor(random() * 1000)::int END
    FROM generate_series(1, ${EVENT_COUNT}::int) n
    JOIN venues v ON v.id = 'large-v' || (1 + n % ${VENUE_COUNT}::int)
    CROSS JOIN LATERAL (SELECT
      (ARRAY['Nordlys', 'Fjord', 'Vinter', 'Midnatt', 'Polar', 'Sommer', 'Bryggen', 'Havblikk'])
        [1 + floor(random() * 8)::int] || ' ' ||
      (ARRAY['Jazz', 'Night', 'Session', 'Festival', 'Live', 'Konsert', 'Weekend', 'Club'])
        [1 + floor(random() * 8)::int] || ' ' || n AS title) t
    CROSS JOIN LATERAL (SELECT (CASE n % 20 WHEN 0 THEN 'sold_out' WHEN 1 THEN 'ended' WHEN 2 THEN 'draft'
                                ELSE 'on_sale' END)::event_status AS status) s
    ON CONFLICT DO NOTHING`;
}

/* Dates, tiers and stock follow the stored events, so a second run stays consistent. Festivals get three
   dates. Two tiers of 500 per date; the cheaper one is the event's min price; stock is 500 minus sold. */
async function insertDatesTiersStock(tx: Tx) {
  await tx.$executeRaw`
    INSERT INTO event_dates (id, event_id, starts_at, ends_at)
    SELECT e.id || '-d' || k, e.id, e.first_starts_at + (k - 1) * interval '1 day',
           e.first_starts_at + (k - 1) * interval '1 day' + interval '3 hours'
    FROM events e CROSS JOIN generate_series(1, 3) k
    WHERE e.id LIKE 'large-%' AND (k = 1 OR e.category = 'festival')
    ON CONFLICT DO NOTHING`;
  await tx.$executeRaw`
    INSERT INTO ticket_tiers (id, event_id, position, name, price_amount, quantity)
    SELECT e.id || '-t' || k, e.id, k, (ARRAY['General', 'VIP'])[k], e.min_price_amount + (k - 1) * 30000, 500
    FROM events e CROSS JOIN generate_series(1, 2) k
    WHERE e.id LIKE 'large-%'
    ON CONFLICT DO NOTHING`;
  await tx.$executeRaw`
    INSERT INTO stock (event_date_id, ticket_tier_id, remaining)
    SELECT d.id, t.id,
           500 - CASE t.position WHEN 1 THEN e.tickets_sold / 2 ELSE e.tickets_sold - e.tickets_sold / 2 END
    FROM events e
    JOIN event_dates d ON d.event_id = e.id
    JOIN ticket_tiers t ON t.event_id = e.id
    WHERE e.id LIKE 'large-%'
    ON CONFLICT DO NOTHING`;
}

const db = createDb(localDatabaseUrl("db:seed:large"));
/* One transaction, so setseed applies to every random() on the same connection. */
await db.$transaction(
  async (tx) => {
    await tx.$executeRaw`SELECT setseed(${RANDOM_SEED}::float8)`;
    await insertPlaces(tx);
    await insertEvents(tx);
    await insertDatesTiersStock(tx);
  },
  { timeout: 300_000 },
);
await db.$executeRaw`ANALYZE`;
await db.$disconnect();
console.log(`Large seed done: ${String(EVENT_COUNT)} events (existing rows kept).`);
