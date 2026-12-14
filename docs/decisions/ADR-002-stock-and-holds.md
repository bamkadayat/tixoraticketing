# ADR-002: Protect stock with atomic updates; holds are rows with an expiry

Status: Accepted (2026-12-14)
Date: 2026-12-14

## Context

Many buyers can try to buy the last tickets at the same moment. Tixora must never sell more tickets than
exist, and a buyer who starts checkout needs their tickets reserved while they pay (30 minutes, F4).
Proof is part of the project: a load test with 500 buyers for 100 tickets must sell exactly 100 (M4).

## Decision

- Stock is one row per event date and ticket tier, with a `remaining` count.
- Reserving tickets is **one atomic statement**:
  `UPDATE stock SET remaining = remaining - n WHERE id = … AND remaining >= n`.
  If it changes 0 rows, the tier is sold out (`SOLD_OUT`, Q-002). No read-then-write.
- A **hold** is a row (`id`, `eventId`, `dateId`, lines, `expiresAt`, `idempotencyKey`) created in the same
  transaction as the stock update.
- Expired holds give their tickets back in two ways: a scheduled job, and lazily whenever stock is read.
  So a stuck job can never lock tickets away.
- How a hold lines up with a Stripe Checkout session is Q-009: creating the session extends the hold to the
  session's expiry.

## Alternatives considered

- **`SELECT … FOR UPDATE`, then update:** correct, but holds a row lock across two statements and is easier to get wrong.
- **Optimistic locking with a version column:** needs retry loops under heavy contention.
- **Redis counters:** fast, but adds a second source of truth that can drift from Postgres.

## Consequences

- Overselling is impossible as long as every stock change uses this statement. Code review and a concurrency
  test check it (R-PERF-5, api-agent rules).
- Every stock change must check the row count. Forgetting it is the main risk.
- Two release paths (job and lazy) must both be tested.
- Code that relies on this decision says so: `// ADR-002: …` (R-CODE-8).
