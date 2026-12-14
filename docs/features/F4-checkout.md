# F4 – Checkout

| | |
| --- | --- |
| **Agent** | web-agent (slice issues labelled `area:web`) |
| **Branch** | `feat/F4-<issue>-<slug>`, one per slice |
| **Route** | `/events/[eventId]/checkout` |
| **Mockup** | [05](../product/mockups/attendee/05-checkout-tickets.png), [06](../product/mockups/attendee/06-checkout-review-pay.png), [07](../product/mockups/attendee/07-purchase-confirmed.png) |
| **Role** | attendee (guests: see Q-010) |
| **Depends on** | F0 |

## Goal

Booking takes three focused steps and under two minutes, and never loses or doubles an order.

## Owns

- `apps/web-app/src/features/checkout/**`
- `apps/web-app/src/app/(attendee)/events/[eventId]/checkout/**`

## Uses (from F0)

- API: `getEvent`, `createHold`, `getHold`, `releaseHold`, `createOrder`, `getOrder`, `getSession` (see Q-014)
- Components: `Stepper`, `Perforation`, `QrCode`

## What to build

The page is a focused overlay on a dimmed backdrop, with "Step N of 3" and a progress bar.

1. **Tickets:** choose an evening (for multi-day events), add tickets from several tiers with
   steppers, a live cart with fee and total, and "Continue with N tickets".
2. **Details:** name and email (prefilled for signed-in attendees), optional phone. Continuing creates
   a **hold** and starts a 30-minute countdown, shown on steps 2 and 3.
3. **Review and pay:** order summary, terms checkbox, "Pay NOK …". Paying creates an order with status
   `pending_payment` (Q-001). In M3 the mock confirms it after 2–4 seconds; from M4 the page redirects to
   Stripe Checkout and the webhook confirms it.
4. **Confirmation:** "Purchase confirmed!", order number, a ticket stub with the lines and a CONFIRMED
   stamp, download and print buttons, "Continue browsing" and "View my tickets".

## Acceptance criteria

- **F4-AC1** Step state lives in the URL (`?step=tickets|details|review|done&hold=…`), so a refresh keeps your place.
- **F4-AC2** Sold-out tiers are disabled with text. Max 6 tickets per order. Continue is disabled at 0 tickets.
- **F4-AC3** Double-clicking Continue or Pay sends one request: buttons are disabled while pending, and
  one idempotency key is generated per attempt and passed to the API.
- **F4-AC4** The countdown is visible and announced only at 5, 2 and 0 minutes. At 0 the hold is
  released and step 1 shows "Your tickets were released" with a Retry button.
- **F4-AC5** The overlay traps focus. Escape or Close returns to the event page and releases the hold
  (when to confirm: see Q-015).
- **F4-AC6** Pay is disabled until the terms are accepted, with a visible reason.
- **F4-AC7** While the order is `pending_payment`, the page shows a waiting state and polls `getOrder` until it is
  confirmed or failed. Failed shows the reason and a retry. (Added for Q-001.)

## Tests

- **F4-T1** Tier steppers update the cart and total (AC2)
- **F4-T2** Hold countdown expiry, with fake timers (AC4)
- **F4-T3** Double click sends one request (AC3)
- **F4-T4** Terms gate (AC6)
- **F4-T5** Confirmation shows the order number (happy path)
- **F4-T6** Focus trap and Escape (AC5)
- **F4-T7** Pending order shows a waiting state, then the confirmation; a failed order shows retry (AC7)

## Related work

The real purchase path (holds, orders, Stripe, webhooks) is backend work in `B#` briefs for the api-agent (M4).
Wiring this screen to it is a later `area:web` slice of F4.

## Out of scope

Real Stripe redirect (M4), discount codes, seat selection.
