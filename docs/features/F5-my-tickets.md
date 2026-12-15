# F5 – My tickets

| | |
| --- | --- |
| **Agent** | web-agent (slice issues labelled `area:web`) |
| **Branch** | `feat/F5-<issue>-<slug>`, one per slice |
| **Route** | `/tickets` |
| **Mockup** | [08](../product/mockups/attendee/08-my-tickets.png) |
| **Mockup questions** | Q-028 in [questions.md](../decisions/questions.md); Q-029 for states without a mockup |
| **Role** | attendee |
| **Depends on** | F0 |

## Goal

Attendees find their tickets in seconds and show a scannable QR pass at the door.

## Owns

- `apps/web-app/src/features/my-tickets/**`
- `apps/web-app/src/app/(attendee)/tickets/**`

## Uses (from F0)

- API: `listMyTickets(tab)`, `toggleSaved`
- Components: `QrCode`, `AccentHeading`, `TicketCard`, `EmptyState`, `ErrorState`
- Dependency to request in the PR: `lean-qr`, so `QrCode` draws a real, scannable code (Q-034)

## What to build

As an attendee:

1. I switch between **Upcoming**, **Past** and **Saved** tabs, each with a count.
2. Each order is a ticket stub: photo, title, date chips, venue, Add to calendar, directions, share.
   The stub side has the order number, ticket count, tier summary and **View tickets**.
3. View tickets opens a pass dialog with one QR code per ticket, the code as text, and previous/next.

## Acceptance criteria

- **F5-AC1** Tabs follow the ARIA tabs pattern and keep the selected tab in the URL (`?tab=past`).
- **F5-AC2** Add to calendar downloads an `.ics` file generated in the browser.
- **F5-AC3** Pass dialog: full screen on mobile, traps focus, Escape closes. The QR has an accessible
  name, the code is visible text, and there is a hint to raise screen brightness.
- **F5-AC4** Past tickets show "Attended" or "Not used". Saved shows ticket cards linking to events.
- **F5-AC5** Each tab has its own empty state (e.g. "No upcoming tickets yet" with a link to Explore).

## Tests

- ~~**F5-T1** Tab switching with arrow keys (AC1)~~ Removed (R-TEST-5)
- **F5-T2** Pass dialog opens, cycles tickets and closes (AC3)
- **F5-T3** `.ics` file content (AC2)
- ~~**F5-T4** Empty states (AC5)~~ Removed (R-TEST-5)

## Out of scope

Wallet passes, ticket transfer, refunds.
