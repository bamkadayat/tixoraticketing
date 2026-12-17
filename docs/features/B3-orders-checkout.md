# B3 – Orders and Stripe Checkout

| | |
| --- | --- |
| **Agent** | api-agent (slice issues labelled `area:api`) |
| **Branch** | `feat/B3-<issue>-<slug>`, one per slice |
| **Routes** | `POST /api/v1/orders`, `GET /api/v1/orders/:id` |
| **Depends on** | B2 |
| **Decisions** | ADR-003, Q-001, Q-003, Q-009, Q-010, Q-048, R-DB, R-MIG |
| **Dependency to request** | `stripe` (Node SDK; check the latest version with `pnpm view stripe version`) |

## Goal

Paying creates exactly one order and one Stripe Checkout session, however often the buyer clicks, and the
price always comes from our database.

## Owns

- `apps/api-server/src/modules/orders/**`, `apps/api-server/src/modules/payments/**`
- New migrations in `packages/db/prisma/migrations/` if the slice needs them

## What to build

1. **Create an order** (`Idempotency-Key` required): the hold must be active (`HOLD_EXPIRED` otherwise).
   - **Step 1, one transaction:** insert the order (`pending_payment`) and its lines from the hold, with
     prices and the fee read from the database, and the buyer from `attendeeSchema` (Q-010).
   - **Step 2, outside any transaction (R-DB-12):** create the Checkout session with the Stripe SDK:
     NOK line items with `unit_amount` in øre, `customer_email`, `expires_at` 30 minutes from now (Stripe's
     minimum), our order ID in `client_reference_id` and `metadata`, and Stripe's own idempotency key derived
     from ours, so a retry never makes a second session.
   - **Step 3, one transaction:** store the session ID and move the hold's `expires_at` to the session's
     (Q-009).
   - Return `{ order, checkoutUrl }`, the contract's `CreatedOrder`. It is only a type in the web app today:
     request a `createdOrderSchema` in `@tixora/shared` (R-OWN-4) and validate the response against it.
2. **Return URLs** use `WEB_ORIGIN`: success goes to the checkout's `?step=done&order=…` (it shows "Confirming
   your payment" and polls, F4); cancel goes back to `?step=pay&hold=…`. The success redirect confirms
   nothing (ADR-003).
3. **Stripe failure:** if Stripe errors or times out, the order stays `pending_payment` without a session and
   the API returns a retryable error; the same `Idempotency-Key` retries step 2.
4. **Get an order:** status, lines, fee and total; `NOT_FOUND` otherwise. Order IDs are random and unguessable
   until orders belong to signed-in buyers (M5).
5. **Settings:** `STRIPE_SECRET_KEY` (a test-mode restricted key, Q-048) and `WEB_ORIGIN`, read at startup;
   the API refuses to start without them.

## Acceptance criteria

- **B3-AC1** One `Idempotency-Key` creates one order and one Checkout session, also when the request is sent
  twice at once or retried after a Stripe timeout.
- **B3-AC2** The session's line items and total equal the order's, which equal the quote for the same cart.
- **B3-AC3** An expired or released hold can't be paid: `HOLD_EXPIRED`, and no session is created.
- **B3-AC4** No Stripe call happens inside a database transaction (R-DB-12).
- **B3-AC5** With the test key, the returned URL opens Stripe's test Checkout page for the right amount.

## Tests

Stripe is replaced at the HTTP boundary (the SDK pointed at a local fake); our code is not mocked.

- **B3-T1** The same `Idempotency-Key` returns the same order and creates one Checkout session (Q-003, crucial)
- **B3-T2** The session's amounts come from the database, not the request (AC2)

## Out of scope

Confirming orders (B4: only the webhook confirms), refunds (B4), emails (Q-046), the web redirect (B5).
