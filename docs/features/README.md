# Features

> **What to build, in which order, and its status.** One brief per feature; every brief has the same layout.

Build order: **F0 first.** When F0 is merged, F1–F10 can be built in parallel.
Each feature is one **parent issue** with small **slice issues** under it; each slice is built by the agent
named in the Agent column and becomes one PR. See [how-we-work.md](../workflow/how-we-work.md#parent-and-slice-issues).

## Index

| ID | Feature | Route | Mockup | Role | Agent | Status |
| --- | --- | --- | --- | --- | --- | --- |
| [F0](F0-foundation.md) | Foundation | layouts, shared UI | all | – | foundation-agent | Not started |
| [F1](F1-home.md) | Home | `/` | 01 | everyone | web-agent | Not started |
| [F2](F2-explore.md) | Explore | `/events` | 02, 03 | everyone | web-agent | Not started |
| [F3](F3-event-details.md) | Event details | `/events/[eventId]` | 04 | everyone | web-agent | Not started |
| [F4](F4-checkout.md) | Checkout | `/events/[eventId]/checkout` | 05, 06, 07 | attendee | web-agent | Not started |
| [F5](F5-my-tickets.md) | My tickets | `/tickets` | 08 | attendee | web-agent | Not started |
| [F6](F6-organizer-dashboard.md) | Organizer dashboard | `/organizer` | 09 | organizer | web-agent | Not started |
| [F7](F7-event-editor.md) | Event editor | `/organizer/events/new`, `/organizer/events/[eventId]/edit` | 10 | organizer | web-agent | Not started |
| [F8](F8-check-in.md) | Check-in | `/organizer/check-in` | 11 | organizer | web-agent | Not started |
| [F9](F9-operations.md) | Operations | `/owner/operations` | 12 | owner | web-agent | Not started |
| [F10](F10-sign-in.md) | Sign in | `/sign-in` | 00 | everyone | web-agent | Not started |

Status values: Not started · In progress · In review · Merged

## Who uses which mock API method

All methods are built in F0 (`apps/web-app/src/lib/api`). If a method changes, check every feature in its row.

| Method | Used by |
| --- | --- |
| `signIn(method)`, `requestMagicLink(email)`, `signOut()` | F10 |
| `getSession()` | F10, F4 |
| `listEvents(filters)` | F1, F2 |
| `getEvent(idOrSlug)` | F3, F4 |
| `toggleSaved(eventId)` | F1, F3, F5 |
| `createHold`, `getHold`, `releaseHold`, `createOrder`, `getOrder` | F4 |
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
| `Stepper` | F4, F7 |
| `VerifiedBadge` | F3, F6, F10 |
| `EmptyState` | F1, F2, F3, F5, F6 |
| `ErrorState` | F1, F2, F3, F5, F6, F7, F10 |
| `LoadingGrid` | F2 |
| `OrganizerContainer` | F6, F7 (and the organizer navbar) |

## Backend briefs

Backend briefs (`B1`, `B2`, …) for M4 are written in M0. See [the milestones](../workflow/how-we-work.md#milestones).
