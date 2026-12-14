# ADR-003: Asynchronous payment through Stripe Checkout and verified webhooks

Status: Accepted (2026-12-14)
Date: 2026-12-14

## Context

Orders must never be lost or charged twice, even when a buyer double-clicks, closes the tab, or the network
fails between Stripe and Tixora. Payments run in Stripe test mode only. The mock API must behave like the real
flow, so the UI doesn't change in M4 (Q-001).

## Decision

1. `createOrder` takes an `Idempotency-Key` (Q-003) and creates an order with status `pending_payment` plus a
   Stripe Checkout session. It returns the order and the checkout URL.
2. The buyer pays on Stripe's hosted Checkout page.
3. **Only the webhook confirms an order.** The webhook handler:
   - verifies the Stripe signature before doing anything else,
   - stores the Stripe event ID with a unique constraint and ignores an event it has already seen,
   - moves the order to `confirmed` and writes an outbox row (ADR-004) to issue tickets.
4. The redirect back from Stripe confirms nothing. The page polls `getOrder` until the order is confirmed
   or failed (F4-AC7).
5. A payment that arrives after its hold expired follows Q-009: take the tickets again if stock allows,
   otherwise refund automatically.
6. A buyer who leaves Stripe without paying: the `checkout.session.expired` webhook moves the order to
   `expired` and releases its hold, so tickets never stay locked by an abandoned payment.

## Alternatives considered

- **Stripe Elements / Payment Intents in our own page:** more control over the UI, but more PCI scope and more
  code to get right.
- **Confirm on the success redirect:** simple, but the redirect can be skipped, repeated or faked.

## Consequences

- Double clicks, retries and repeated webhooks create no extra orders or charges. A test replays idempotency keys
  and sends every webhook twice (nightly, plan section CI/CD).
- The UI needs a waiting state while payment is pending (F4-AC7).
- Local development needs the Stripe CLI to forward webhooks.
- Refunds for late payments must be built and tested in M4.
