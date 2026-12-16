# Product overview

> **What we build and for whom.** Read this first. For how the code is built, see
> [../engineering/architecture.md](../engineering/architecture.md).

**Discover. Book. Experience.**

## In one paragraph

Tixora is a ticketing platform for small venues and events across Norway. Attendees find and book
events quickly. Organizers create events and follow sales from one dashboard. Ticket sales stay
correct when many people buy at the same time: no overselling, no double charges, no lost orders.
It is a portfolio project, so code quality, accessibility and readability matter as much as features.

- UI language: English
- Prices: NOK, sent and stored as `{ amount, currency }` with the amount in øre (integers)
- Time zone: Europe/Oslo (times stored as UTC)
- Payments: Stripe test mode only. No real tickets are sold.

## Roles (exactly three)

| Role | What they do | How they log in (from M5) |
| --- | --- | --- |
| `attendee` | Finds events, books tickets, shows QR passes at the door | Google or email link |
| `organizer` | Creates and publishes events, follows sales, checks in tickets | Google or email link; the owner can mark them "Verified organizer" |
| `owner` | Runs the platform: orders, queues, payments, organizers | Google or email link, only for allowlisted owner emails |

- Login method and role are separate. Any method signs you in; the account decides the role.
- One account can link several login methods, but only with a verified email.
- Demo accounts use email so recruiters can always get in.

## Screens

Do not add pages without asking. Mockups are in [mockups/](mockups/), one folder per role.

| Route | Screen | Feature | Mockup | Who |
| --- | --- | --- | --- | --- |
| `/sign-in` | Sign in (Google, email link) | F10 | [00](mockups/attendee/00-sign-in.png) | everyone |
| `/` | Home | F1 | [01](mockups/attendee/01-home.png) | everyone |
| `/events` | Explore: grid, list, calendar (`?view=calendar`) | F2 | [02](mockups/attendee/02-explore.png), [03](mockups/attendee/03-calendar.png) | everyone |
| `/events/[slug]` | Event details | F3 | [04](mockups/attendee/04-event-details.png) | everyone |
| `/events/[slug]/checkout` | Checkout: 2 steps + confirmation (Q-021, Q-043) | F4 | [05](mockups/attendee/05-checkout-tickets.png), [06b](mockups/attendee/06b-review-pay-desktop.png), [06c](mockups/attendee/06c-review-pay-mobile.png), [07](mockups/attendee/07-purchase-confirmed.png) | attendee |
| `/tickets` | My tickets | F5 | [08](mockups/attendee/08-my-tickets.png) | attendee |
| `/organizer` | My events dashboard | F6 | [09](mockups/organizer/09-dashboard.png) | organizer |
| `/organizer/events/new`, `/organizer/events/[slug]/edit` | Create or edit event | F7 | [10](mockups/organizer/10-create-event-step-1.png) | organizer |
| `/organizer/check-in` | Check-in (mobile first) | F8 | [11](mockups/organizer/11-check-in-mobile.png) | organizer |
| `/owner/operations` | Operations | F9 | [12](mockups/owner/12-operations.png) | owner |
| `/health` | Health check: does the web app reach the API and the database | M1 | – | everyone |

F0 (Foundation) has no screen of its own. It builds the shared layouts and parts every screen uses.

**No mockup yet:** event editor steps 2–7, the QR pass dialog, the
"Check your inbox" sign-in state, empty and error states, and mobile layouts (except check-in).
Agents design these from the existing tokens and components, and show them in the PR.

## Main user journeys

1. **Attendee books:** Home (F1) or Explore (F2) → Event details (F3) → Checkout (F4) → My tickets (F5)
2. **Organizer sells:** Sign in (F10) → Dashboard (F6) → Create event (F7) → Check-in at the door (F8)
3. **Owner keeps it healthy:** Sign in (F10) → Operations (F9): failed jobs, payment events, orders

## Glossary

| Word | Meaning |
| --- | --- |
| Øre | 1/100 of a krone. All money amounts are whole øre. |
| Tier | A ticket type for an event, e.g. General, Early Bird, VIP, with its own price and quantity. |
| Event date | One evening of an event. A multi-day festival has several. |
| Hold | Tickets reserved for one buyer for 30 minutes during checkout. Released when it expires. |
| Order | A purchase: event, date, tier lines, total, fee and status. |
| Ticket | One admission inside an order, with a code shown as a QR. Valid until used once. |
| Idempotency key | One ID per attempt at a write, so a double click creates only one order. |
| Magic link | A one-time sign-in link sent by email. |
| Verified organizer | An organizer the owner has reviewed and approved. Shown with the `VerifiedBadge`. |
| Failed job / webhook event | Backend items the owner sees in Operations (F9). Mocked until M6. |
