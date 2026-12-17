# Database patterns

> **One reference for list endpoints** (R-DB). Copy the shape, not the exact columns: B1 decides the real schema.
> Checked against the installed Prisma 7.10.1 client: `Prisma.sql`, `Prisma.join` and `Prisma.empty` exist,
> and `$queryRaw` takes a tagged template or a `Prisma.sql` value.

## List events: filter, search, sort, keyset pagination

The example assumes the list columns live on `events`, kept up to date on write so one index serves each
list: `first_starts_at`, `min_price` and `city` (copied from the venue). B1 decides whether to do that or join.

### 1. Validate the input (R-DB-3)

```ts
import { z } from "zod";
import { citySchema } from "@tixora/shared";

/* Sort keys the UI offers. Each one maps to fixed SQL below; the request never supplies SQL. */
const sortSchema = z.enum(["date", "price"]);

export const listEventsQuery = z.object({
  q: z.string().trim().min(1).max(100).optional(),
  city: citySchema.optional(),
  sort: sortSchema.default("date"),
  cursor: z.string().max(200).optional(),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

/* The cursor is the last row's sort value and ID, base64url JSON, parsed like any other input. */
const cursorSchema = z.object({ v: z.union([z.string().max(40), z.number().int()]), id: z.string().max(40) });
```

### 2. Whitelisted sort and the query (R-DB-1, 2, 6, 7, 9)

```ts
import { Prisma, type Db } from "@tixora/db";

/* R-DB-2: the only SQL a sort key can choose. */
const SORTS = {
  date: { key: Prisma.sql`e.first_starts_at`, cast: Prisma.sql`::timestamptz` },
  price: { key: Prisma.sql`e.min_price`, cast: Prisma.sql`::int` },
} as const;

type Row = { id: string; slug: string; title: string; city: string; first_starts_at: Date; min_price: number };

export async function listEvents(db: Db, query: z.infer<typeof listEventsQuery>) {
  const sort = SORTS[query.sort];
  const after = query.cursor === undefined ? undefined : cursorSchema.parse(decodeCursor(query.cursor));
  const where: Prisma.Sql[] = [Prisma.sql`e.status IN ('on_sale', 'sold_out')`];
  if (query.city !== undefined) where.push(Prisma.sql`e.city = ${query.city}`);
  if (query.q !== undefined) {
    /* Full-text for whole words, trigram similarity for partial words and typos (R-DB-9). */
    where.push(Prisma.sql`(e.search @@ websearch_to_tsquery('simple', ${query.q}) OR e.title % ${query.q})`);
  }
  if (after !== undefined) where.push(Prisma.sql`(${sort.key}, e.id) > (${after.v}${sort.cast}, ${after.id})`);

  /* limit + 1 tells us whether there is a next page, without COUNT (R-DB-6). */
  const rows = await db.$queryRaw<Row[]>`
    SELECT e.id, e.slug, e.title, e.city, e.first_starts_at, e.min_price
    FROM events e
    WHERE ${Prisma.join(where, " AND ")}
    ORDER BY ${sort.key}, e.id
    LIMIT ${query.limit + 1}`;

  const items = rows.slice(0, query.limit);
  const last = items.at(-1);
  const more = rows.length > query.limit && last !== undefined;
  return { items, nextCursor: more ? encodeCursor(cursorValue(last, query.sort), last.id) : null };
}
```

`decodeCursor`, `encodeCursor` and `cursorValue` are small helpers (base64url JSON, and the sorted column's
value of the last row). Every value is a `${…}` parameter; the only SQL that varies comes from `SORTS` or is
written in the code. A `Prisma.raw(…)` or `$queryRawUnsafe(…)` anywhere fails `pnpm lint`.

### 3. The indexes it needs (R-DB-8, 9)

Written in the migration's SQL (created with `prisma migrate dev --create-only`, R-MIG-6), because Prisma's
schema can't express all of them. One index per list the UI offers, each ending in `id` for the keyset:

```sql
CREATE EXTENSION IF NOT EXISTS pg_trgm;

ALTER TABLE events ADD COLUMN search tsvector
  GENERATED ALWAYS AS (to_tsvector('simple', coalesce(title, '') || ' ' || coalesce(genre, ''))) STORED;
CREATE INDEX events_search_idx ON events USING gin (search);
CREATE INDEX events_title_trgm_idx ON events USING gin (title gin_trgm_ops);

CREATE INDEX events_listed_date_idx ON events (first_starts_at, id) WHERE status IN ('on_sale', 'sold_out');
CREATE INDEX events_listed_price_idx ON events (min_price, id) WHERE status IN ('on_sale', 'sold_out');
CREATE INDEX events_listed_city_date_idx ON events (city, first_starts_at, id) WHERE status IN ('on_sale', 'sold_out');
```

`'simple'` doesn't stem words, which suits event titles that mix Norwegian and English; switch to
`'norwegian'` only if measured search results are better.

### Not sure yet (check before relying on it)

- **Indexes on a large production table:** `CREATE INDEX CONCURRENTLY` avoids locking writes, but it can't run
  inside a transaction. Check how Prisma 7 runs a migration file before using it in one.
- **Trigram threshold:** `%` uses `pg_trgm.similarity_threshold` (0.3 by default). Measure on real titles before
  tuning it.

## Proof in the PR (R-DB-10)

Run on the large seed, then paste the summary: execution time, the index used, rows read.

```sql
EXPLAIN (ANALYZE, BUFFERS) SELECT … ;  -- the exact query with real parameter values
```

## Planned: `pnpm db:seed:large` (B1)

- Local only: refuses to run unless `DATABASE_URL` points at `localhost`.
- Inserts 2,000 events for now (and their venues and dates). The count is one constant, so it can grow to
  1,000,000 later. Uses `INSERT … SELECT … FROM generate_series(…)` with spread-out cities, dates, prices
  and titles from a word list, so the planner sees real distributions.
- Runs `ANALYZE` at the end, so plans reflect the new data.
- Built in B1 (#206), next to the normal seed.
