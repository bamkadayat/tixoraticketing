# B2 – Holds and stock

| | |
| --- | --- |
| **Agent** | api-agent (slice issues labelled `area:api` or `area:worker`) |
| **Branch** | `feat/B2-<issue>-<slug>`, one per slice |
| **Routes** | `POST /api/v1/holds`, `GET /api/v1/holds/:id`, `DELETE /api/v1/holds/:id` |
| **Depends on** | B1 |
| **Decisions** | ADR-002, Q-002, Q-003, Q-007, Q-044, Q-047, R-DB, R-MIG |

## Goal

Tixora never sells a ticket twice. Holding tickets is one atomic statement per tier, and a hold that runs
out always gives its tickets back, exactly once.

## Owns

- `apps/api-server/src/modules/holds/**`
- `apps/worker/src/jobs/release-holds.ts`
- `load/holds.js` (the k6 script, Q-047)
- New migrations in `packages/db/prisma/migrations/` if the slice needs a column or index

## What to build

1. **Create a hold** (`Idempotency-Key` required, Q-003): in **one transaction**, for each line,
   `UPDATE stock SET remaining = remaining - n WHERE event_date_id = … AND ticket_tier_id = … AND remaining >= n`
   as a tagged `$executeRaw` (ADR-002, R-DB-1), then insert the hold and its lines. If any line changes 0
   rows, roll back the whole transaction and return `SOLD_OUT` with the tier in `details`. The hold expires
   30 minutes after creation (Q-007).
2. **Idempotency:** store the key with a hash of the request body. The same key and body returns the first
   hold; the same key with a different body returns `CONFLICT`.
3. **Get a hold:** `HOLD_EXPIRED` once `expires_at` has passed, `NOT_FOUND` for an unknown ID.
4. **Release a hold** (Leave or Change tickets in F4): give the stock back and mark the hold `released`.
5. **Expiry:** an expired hold returns its stock in two ways (ADR-002):
   - **Lazily:** before stock is read or reserved, release expired holds for that date.
   - **Job:** the worker releases all expired holds every minute (`release-holds`).
6. **Exactly once:** releasing is a guarded update, `UPDATE holds SET status = 'released' WHERE id = … AND
   status = 'active' RETURNING …`; stock comes back only when that update returned a row, in the same
   transaction. So a hold released by the job, the lazy path and the buyer at the same moment returns its
   stock once.
7. **Load test** (Q-047): a k6 script where 500 virtual buyers try to hold 1 ticket of a 100-ticket tier at
   the same time against the local API.

## Acceptance criteria

- **B2-AC1** Concurrent holds never take more than the remaining stock; a hold is all or nothing across its
  lines; `remaining` never goes below 0 (the `CHECK` from B1 backs this up).
- **B2-AC2** The same `Idempotency-Key` returns the same hold; a reused key with a different body is `CONFLICT`.
- **B2-AC3** An expired hold returns its stock exactly once, by the job or lazily, whichever runs first.
- **B2-AC4** Releasing a hold by hand returns its stock once; releasing it again does nothing.
- **B2-AC5** The k6 run: exactly 100 holds succeed and 400 get `SOLD_OUT`; the numbers go in the PR.

## Tests

- **B2-T1** Concurrent holds never sell more than the remaining stock (ADR-002, crucial)
- **B2-T2** An expired hold releases its stock exactly once, even when the job and a read race (crucial)
- **B2-T3** The same `Idempotency-Key` returns the same hold (Q-003)

## Out of scope

Orders and payment (B3), extending a hold for a Checkout session (B3), the web app (B5).
