# F4 – Checkout

| | |
| --- | --- |
| **Agent** | web-agent (slice issues labelled `area:web`) |
| **Branch** | `feat/F4-<issue>-<slug>`, one per slice |
| **Route** | `/events/[slug]/checkout` |
| **Mockup** | [05](../product/mockups/attendee/05-checkout-tickets.png) step 1, [06b](../product/mockups/attendee/06b-review-pay-desktop.png) and [06c](../product/mockups/attendee/06c-review-pay-mobile.png) step 2 (Q-043; they replace [06](../product/mockups/attendee/06-checkout-review-pay.png)), [07](../product/mockups/attendee/07-purchase-confirmed.png) confirmation. Content reference only: the overlay framing is replaced by Q-042 |
| **Mockup questions** | Q-021, Q-022, Q-043, Q-025, Q-026 in [questions.md](../decisions/questions.md); Q-029 for states without a mockup |
| **Role** | attendee (guests: see Q-010) |
| **Depends on** | F0 |

## Goal

Booking takes two focused steps and under two minutes, and never loses or doubles an order.

## Owns

- `apps/web-app/src/features/checkout/**`
- `apps/web-app/src/app/(checkout)/events/[slug]/checkout/**`

## Uses (from F0)

- API: `getEvent`, `quoteCart` (Q-041), `createHold`, `getHold`, `releaseHold`, `createOrder`, `getOrder`, `getSession` (see Q-014)
- Components: `QuantityStepper`, `Perforation`, `QrCode`

## What to build

Checkout is a normal page with a slim header: the logo and "Back to event" (Q-042). No site navbar or footer.
Steps 1 and 2 show an in-page stepper of three steps and a left-aligned heading (Q-043).

1. **Tickets:** choose an evening (for multi-day events), add tickets from several tiers with
   steppers, a live cart with the fee and total from the API (Q-022), and "Continue with N tickets".
   Continuing creates a **hold** and starts a 30-minute countdown.
2. **Details and payment:** name and email (prefilled for signed-in attendees), optional phone, the order
   summary, the countdown, a terms checkbox and "Pay NOK …". Paying creates an order with status
   `pending_payment` (Q-001). In M3 the mock confirms it after 2–4 seconds; from M4 the page redirects to
   Stripe Checkout and the webhook confirms it.
3. **Confirmation** (no step counter): "Purchase confirmed!", order number, a ticket stub with the lines and a
   CONFIRMED stamp, download and print buttons, "Continue browsing" and "View my tickets".

## Acceptance criteria

- **F4-AC1** Step state lives in the URL (`?step=tickets|pay|done&hold=…`), so a refresh keeps your place.
- **F4-AC2** Sold-out tiers are disabled with text. Max 6 tickets per order. Continue is disabled at 0 tickets.
- **F4-AC3** Double-clicking Continue or Pay sends one request: buttons are disabled while pending, and
  one idempotency key is generated per attempt and passed to the API.
- **F4-AC4** The countdown is visible and announced only at 5, 2 and 0 minutes. At 0 the hold is
  released and step 1 shows "Your tickets were released" with a Retry button.
- **F4-AC5** Checkout is a page, not a modal: no focus trap, and Escape does nothing. "Back to event" returns
  to the event page, replacing the checkout history entry. With a hold it first asks "Leave checkout? Your
  tickets will be released." (Q-015): Stay, or Escape in the dialog, keeps the hold and returns focus to the
  link; Leave releases the hold, then goes back (Q-042).
- **F4-AC6** Pay is disabled until the terms are accepted, with a visible reason.
- **F4-AC7** While the order is `pending_payment`, the page shows a waiting state and polls `getOrder` until it is
  confirmed or failed. Failed shows the reason and a retry. (Added for Q-001.)

## Tests

- **F4-T1** Tier steppers update the cart and total (AC2)
- **F4-T2** Hold countdown expiry, with fake timers (AC4)
- **F4-T3** Double click sends one request (AC3)
- **F4-T4** Terms gate (AC6)
- **F4-T5** Confirmation shows the order number (happy path)
- **F4-T6** Back to event asks before releasing a hold and leaves at once without one; Escape on the page does nothing (AC5)
- **F4-T7** Pending order shows a waiting state, then the confirmation; a failed order shows retry (AC7)

## Related work

The real purchase path (holds, orders, Stripe, webhooks) is backend work in `B#` briefs for the api-agent (M4).
Wiring this screen to it is a later `area:web` slice of F4.

## Out of scope

Real Stripe redirect (M4), discount codes, seat selection.
