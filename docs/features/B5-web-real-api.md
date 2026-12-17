# B5 – Web app on the real API

| | |
| --- | --- |
| **Agent** | foundation work (slice issues labelled `area:shared`); the checkout redirect is `area:web` |
| **Branch** | `feat/B5-<issue>-<slug>`, one per slice |
| **Depends on** | B1–B4 |
| **Decisions** | Q-001, Q-008, Q-045, R-TEST-10 |
| **Dependency to request** | `@playwright/test` and `@axe-core/playwright` (the first end-to-end journeys, R-TEST-10) |

## Goal

A buyer on `billett.bamtechs.com` buys a real test-mode ticket, and no feature component changes: only the
place behind `@/lib/api`.

## Owns

- `apps/web-app/src/lib/api/**` (an HTTP client next to the mock)
- `apps/web-app/src/features/checkout/**` for the redirect to Stripe only (`area:web`, web-agent)
- `e2e/**` (Playwright journeys 1 and 2)

## What to build

1. **HTTP client** implementing `TicketingApi` for `listEvents`, `getEvent`, `getOrganizer`, `quoteCart`,
   `createHold`, `getHold`, `releaseHold`, `createOrder`, `getOrder`. It parses every response with the shared
   Zod schema and turns error bodies into the same `ApiError` the mock throws.
2. **Which API:** `API_URL` set means the real API for those operations; everything else (sessions, saved
   events, My tickets, organizer and owner) stays on the mock until its milestone (Q-045). Tests keep the mock.
3. **Pay** (`area:web`): `createOrder` now returns a Stripe URL; the page goes there instead of straight to
   step 3. Back from Stripe, the existing "Confirming your payment" screen polls `getOrder` (F4-AC7).
4. **End-to-end journeys** 1 and 2 from R-TEST (Playwright + axe), against the local stack with the Stripe CLI.

## Acceptance criteria

- **B5-AC1** With `API_URL` set, Explore, event pages and checkout read from the API; without it, the mock
  as before. No feature file changes except the Pay redirect.
- **B5-AC2** A test card payment on the live site ends on "Purchase confirmed!" with the right order.
- **B5-AC3** Journey 1 (find, choose, pay, confirmed) and journey 2 (sold out) pass in CI.

## Tests

- **B5-T1** Journey 1: find an event, choose tickets, pay with a Stripe test card, see the confirmation
- **B5-T2** Journey 2: the last ticket is taken, and the second buyer sees the sold-out message

## Out of scope

My tickets on the real API (M5, Q-045), emails (Q-046).
