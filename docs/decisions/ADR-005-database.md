# ADR-005: Neon PostgreSQL with Prisma

Status: Accepted (2026-12-14)
Date: 2026-12-14

## Context

Tixora needs a relational database with real transactions and row-level guarantees (ADR-002), within a budget
of about 150 kr a month for the whole platform. Schema changes must be safe to deploy without downtime.

## Decision

- **PostgreSQL on Neon**, free tier for now (check the current limits before M1).
- **Local development** uses PostgreSQL in Docker (`docker-compose.yml`), the same major version as Neon (18),
  on port 5433 with one `DATABASE_URL`. Neon is only for the deployed app.
- **Prisma** for the schema, migrations and typed queries, in `packages/db`.
- The apps use Neon's **pooled** connection string; migrations use the **direct** connection string.
- Migrations are **backward compatible**: add first, remove in a later release. Deploys run
  `prisma migrate deploy` before the new code goes live.
- A risky migration is tried first on a **Neon branch** (a copy of the database).
- The few statements Prisma can't express safely, like the atomic stock update (ADR-002), use raw SQL
  through Prisma, with a comment pointing to the ADR.

## Alternatives considered

- **Azure Database for PostgreSQL:** stays inside Azure, but its smallest tier costs more than the whole budget.
- **Drizzle or plain SQL:** lighter and closer to SQL, but Prisma's migrations and types are faster to work with
  for one developer and several agents.

## Consequences

- Free database and cheap test copies through branching.
- A free-tier database may sleep when idle, so the first request after a pause is slower.
- Two connection strings to manage (pooled and direct) in every environment.
- Raw SQL is limited to a few places and documented there.
