# Features

> **What to build, and in which order.** Status is in [../STATUS.md](../STATUS.md). One brief per feature; every brief has the same layout.

Build order: **F0 first.** When F0 is merged, F1–F10 can be built in parallel.
Each feature is one **parent issue** with small **slice issues** under it; each slice is built by the agent
named in the Agent column and becomes one PR. See [how-we-work.md](../workflow/how-we-work.md#parent-and-slice-issues).

## Index

| ID | Feature | Route | Mockup | Role | Agent |
| --- | --- | --- | --- | --- | --- |
| [F0](F0-foundation.md) | Foundation | layouts, shared UI | all | – | foundation-agent |
| [F1](F1-home.md) | Home | `/` | 01 | everyone | web-agent |
| [F2](F2-explore.md) | Explore | `/events` | 02, 03 | everyone | web-agent |
| [F3](F3-event-details.md) | Event details | `/events/[slug]` | 04 | everyone | web-agent |
| [F4](F4-checkout.md) | Checkout | `/events/[slug]/checkout` | 05, 06, 07 | attendee | web-agent |
| [F5](F5-my-tickets.md) | My tickets | `/tickets` | 08 | attendee | web-agent |
| [F6](F6-organizer-dashboard.md) | Organizer dashboard | `/organizer` | 09 | organizer | web-agent |
| [F7](F7-event-editor.md) | Event editor | `/organizer/events/new`, `/organizer/events/[slug]/edit` | 10 | organizer | web-agent |
| [F8](F8-check-in.md) | Check-in | `/organizer/check-in` | 11 | organizer | web-agent |
| [F9](F9-operations.md) | Operations | `/owner/operations` | 12 | owner | web-agent |
| [F10](F10-sign-in.md) | Sign in | `/sign-in` | 00 | everyone | web-agent |

### Backend briefs (M4)

Built in order; each needs the one before it. They follow R-DB and R-MIG in [rules.md](../engineering/rules.md).

| ID | Brief | Routes | Agent |
| --- | --- | --- | --- |
| [B1](B1-data-events.md) | Data model and events API | `/api/v1/events`, `/organizers`, `/quotes` | api-agent |
| [B2](B2-holds-stock.md) | Holds and stock | `/api/v1/holds` | api-agent |
| [B3](B3-orders-checkout.md) | Orders and Stripe Checkout | `/api/v1/orders` | api-agent |
| [B4](B4-webhooks-worker.md) | Stripe webhooks, outbox and worker | `/api/v1/webhooks/stripe`, worker | api-agent |
| [B5](B5-web-real-api.md) | Web app on the real API | `lib/api`, checkout redirect | foundation work, web-agent |

## Who uses which mock API method

All methods are built in F0 (`apps/web-app/src/lib/api`). If a method changes, check every feature in its row.

| Method | Used by |
| --- | --- |
| `signIn(method)`, `requestMagicLink(email)`, `signOut()` | F10 |
| `getSession()` | F10, F4 |
| `listEvents(filters)` | F1, F2 |
| `getEvent(idOrSlug)` | F3, F4 |
| `getOrganizer(id)` | F3 |
| `toggleSaved(eventId)` | F1, F3, F5 |
| `quoteCart`, `createHold`, `getHold`, `releaseHold`, `createOrder`, `getOrder` | F4 |
| `listMyTickets(tab)` | F5 |
| `getOrganizerStats()` | F6 |
| `listOrganizerEvents()` | F6, F8 |
| `getEventDraft(id)`, `saveEventDraft(step, data)`, `publishEvent(id, when)` | F7 |
| `checkInTicket(eventId, code)` | F8 |
| `getQueueStats()`, `listFailedJobs()`, `retryFailedJob(id)`, `listWebhookEvents()`, `listRecentOrders()` | F9 |

## Who uses which shared component

All built in F0. If a component changes, check every feature in its row.

| Component | Used by |
| --- | --- |
| `TicketCard` | F1, F2, F5 |
| `AccentHeading` | F1, F2, F3, F5, F6 |
| `StatusTag` | F1, F2, F3, F6 |
| `DateBox` | F1 |
| `Perforation` | F4 |
| `QrCode` | F4, F5 |
| `QuantityStepper` | F4 |
| `StepList` | F7 |
| `VerifiedBadge` | F3, F6 |
| `EmptyState` | F1, F2, F3, F5, F6 |
| `ErrorState` | F1, F2, F3, F5, F6, F7, F10 |
| `LoadingGrid` | F2 |
| `OrganizerContainer` | F6, F7 (and the organizer navbar) |

## Backend briefs

Backend briefs (`B1`, `B2`, …) for M4 are written in M0. See [the milestones](../workflow/how-we-work.md#milestones).
