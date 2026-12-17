# B4 – Stripe webhooks, outbox and worker

| | |
| --- | --- |
| **Agent** | api-agent (slice issues labelled `area:api` or `area:worker`); the Azure worker app is `area:infra` |
| **Branch** | `feat/B4-<issue>-<slug>`, one per slice |
| **Routes** | `POST /api/v1/webhooks/stripe`; the worker's `GET /health` |
| **Depends on** | B3 |
| **Decisions** | ADR-003, ADR-004 (amended by Q-044), ADR-006, Q-009, Q-048, R-DB, R-MIG |

## Goal

Only a verified Stripe webhook confirms an order, a repeated webhook changes nothing, and tickets are issued
exactly once, even if a process crashes in the middle.

## Owns

- `apps/api-server/src/modules/payments/webhooks/**`
- `apps/worker/**` (except `src/jobs/release-holds.ts`, B2)
- New migrations in `packages/db/prisma/migrations/` if the slice needs them

## What to build

1. **Webhook endpoint:** reads the **raw** body and verifies the `Stripe-Signature` header with
   `STRIPE_WEBHOOK_SECRET` before anything else; a bad signature is 400 and nothing is stored (ADR-003).
2. **Duplicates:** insert the Stripe event ID into `stripe_events` with `ON CONFLICT DO NOTHING`; if it was
   already there, answer 200 and stop. Events can arrive out of order, so every handler checks the order's
   current status instead of trusting the event order.
3. **Handlers** (each one transaction with a guarded update, `WHERE status = 'pending_payment'`):
   - `checkout.session.completed` with `payment_status = 'paid'`, and
     `checkout.session.async_payment_succeeded`: confirm the order, mark the hold `converted`, and insert an
     `issue-tickets` job in the same transaction (the outbox).
   - `checkout.session.async_payment_failed`: mark the order `failed` and release the hold.
   - `checkout.session.expired`: mark the order `expired` and release the hold (Q-009).
   - **Late payment** (the hold already expired): take the stock again with the ADR-002 statement; if it
     can't, mark the order `failed` and add a `refund-order` job.
4. **Answer fast:** the handler only does these short database writes, then returns 200.
5. **Worker, a Postgres queue** (Q-044): polls `jobs` with `SELECT … FOR UPDATE SKIP LOCKED`, runs each job,
   retries with backoff, and after 5 attempts marks it `failed` (shown in Operations in M6).
   - `issue-tickets`: creates one ticket per bought seat with a unique, unguessable code; running it twice
     creates no extra tickets (unique order and seat number).
   - `refund-order`: refunds through Stripe with an idempotency key; running it twice refunds once.
   - `release-holds` (from B2) runs every minute.
   - Serves `GET /health` on its port (ADR-006).
6. **Azure** (`area:infra`, the human): the `tixora-worker` app on the existing plan with Always On, the
   `STRIPE_WEBHOOK_SECRET` and `STRIPE_SECRET_KEY` in Key Vault, and the production webhook endpoint in Stripe
   pointing at `https://api.billett.bamtechs.com/api/v1/webhooks/stripe`.

## Acceptance criteria

- **B4-AC1** A webhook with a bad or missing signature is rejected and changes nothing.
- **B4-AC2** The same Stripe event twice confirms the order once and creates one `issue-tickets` job.
- **B4-AC3** A confirmed order and its job commit together: no confirmed order without a job, no job without
  a confirmed order.
- **B4-AC4** Tickets are issued exactly once per bought seat, also when the job runs twice or the worker
  restarts mid-job.
- **B4-AC5** An abandoned or failed payment releases the hold; a late payment is re-held or refunded.
- **B4-AC6** End to end with the Stripe CLI (`stripe listen --forward-to …`): a test card payment ends with a
  confirmed order and its tickets.

## Tests

- **B4-T1** A webhook with a bad signature is rejected; a duplicate webhook is ignored (ADR-003, crucial)
- **B4-T2** `issue-tickets` run twice for one order creates each ticket once (AC4)
- **B4-T3** A payment after the hold expired takes the stock again, or refunds when it is sold out (AC5)

## Out of scope

Emails (Q-046), the Operations screens (M6), Azure Service Bus (Q-044: later, if at all).
