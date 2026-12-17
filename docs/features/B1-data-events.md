# B1 – Data model and events API

| | |
| --- | --- |
| **Agent** | api-agent (slice issues labelled `area:db` or `area:api`) |
| **Branch** | `feat/B1-<issue>-<slug>`, one per slice |
| **Routes** | `GET /api/v1/events`, `GET /api/v1/events/:idOrSlug`, `GET /api/v1/organizers/:id`, `POST /api/v1/quotes` |
| **Depends on** | M1 (API skeleton, Neon), F0 (`@tixora/shared` schemas) |
| **Decisions** | ADR-005, Q-002, Q-004, Q-005, Q-006, Q-008, Q-022, Q-041, R-DB, R-MIG |

## Goal

The real database holds the same events as the mock, and the API serves them as fast as the mock does, behind
the same contract, so the web app can switch without changing a feature.

## Owns

- `packages/db/prisma/**` (schema, migrations, seed) and `packages/db/src/**`
- `apps/api-server/src/modules/events/**`, `apps/api-server/src/middleware/**`
- `docker-compose.yml` (local Postgres only)

## Uses

- Shared schemas: `eventSchema`, `organizerSchema`, `eventFiltersSchema`, `pageQuerySchema`, `quoteSchema`,
  `orderLineSchema`, `apiErrorSchema`, `MAX_TICKETS_PER_ORDER`
- Mock fixtures in `apps/web-app/src/lib/api/mock/fixtures` as the seed's source of truth (copy the data, don't
  import across apps)

## What to build

1. **Local database:** `docker-compose.yml` with PostgreSQL 18 on port 5433 (ADR-005), one `DATABASE_URL` in
   `.env.example`. Scripts: `pnpm db:migrate`, `pnpm db:seed`, `pnpm db:reset`.
2. **Schema** (R-DB-13–16), all tables at once so later briefs only add columns:
   - `organizers`, `venues`, `events`, `event_dates`, `ticket_tiers`
   - `stock`: one row per event date and tier, with `remaining` (ADR-002)
   - `holds`, `hold_lines`, `orders`, `order_lines`, `tickets`
   - `idempotency_keys` (Q-003), `stripe_events` (ADR-003), `jobs` (the outbox and queue, Q-044)
3. **Seed:** the mock's organizers, venues and 12 events with the same IDs and slugs, so every web URL keeps
   working. Stock starts at each tier's capacity minus `sold`.
   Also `pnpm db:seed:large` for the R-DB-10 proof, as planned in [db-patterns.md](../engineering/db-patterns.md).
4. **Endpoints** under `/api/v1` (Q-008), each parsing its input with the shared Zod schema first (R-DB-3):
   - **List events:** the filters and sort of `eventFiltersSchema`, only `on_sale` and `sold_out` events (as the
     mock), keyset pagination `{ items, nextCursor }` (Q-004, R-DB-6). Text search is full-text plus
     `pg_trgm` on title, genre and venue name (R-DB-9), shaped like the example in `db-patterns.md`.
   - **Get event** by ID or slug; **get organizer** by ID. `NOT_FOUND` otherwise.
   - **Quote a cart:** subtotal, NOK 25 fee per ticket and total in øre (Q-022, Q-041), from the database's
     prices, never from the request. `VALIDATION_FAILED` for an unknown date or tier or more than 6 tickets.
5. **Errors:** one middleware maps every failure to `{ code, message, details? }` (Q-002). Unknown errors
   return 500 with a generic message and are logged; stack traces never reach the response.
6. **Connections:** the pooled `DATABASE_URL` for the app with `statement_timeout = 5s`; the direct URL only
   for migrations. Least privilege (R-DB-5): the app's role reads and writes rows but can't change the schema,
   migrations use their own role. Creating the two Neon roles is `area:infra` (the human).

## Acceptance criteria

- **B1-AC1** `docker compose up -d`, `pnpm db:migrate` and `pnpm db:seed` give a local database with the
  mock's 12 events; a fresh clone needs nothing else.
- **B1-AC2** The schema follows R-DB-13–16: constraints in the database, money in øre, `timestamptz`,
  enums matching the shared ones, an index for every filter, join and sort.
- **B1-AC3** `GET /events` returns the same events, in the same order, as the mock for the same query, with
  cursor pagination that never repeats or skips an event.
- **B1-AC4** `GET /events/:idOrSlug` and `GET /organizers/:id` return the shared shapes, or `NOT_FOUND`.
- **B1-AC5** `POST /quotes` prices from the database; the fee and total match the mock for the same cart.
- **B1-AC6** Every list and lookup query uses an index: `EXPLAIN (ANALYZE, BUFFERS)` output in the PR (R-DB-10).
- **B1-AC7** No user input reaches SQL text: only Prisma Client and tagged `$queryRaw` (R-DB-1–3).

## Tests

Supertest against the local Postgres (R-TEST-10). Each test seeds what it needs.

- **B1-T1** The quote's fee and total are calculated in øre from the database's prices (AC5)
- **B1-T2** A search containing SQL (`'; DROP TABLE events; --`) is treated as text: it returns an empty
  list and every table is still there (AC7)

## Out of scope

Holds and orders (B2, B3), saved events and sessions (M5), organizer and owner endpoints (M6), images
(the cover files are still missing: a separate fix).
