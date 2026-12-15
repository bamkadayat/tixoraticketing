# F6 – Organizer dashboard

| | |
| --- | --- |
| **Agent** | web-agent (slice issues labelled `area:web`) |
| **Branch** | `feat/F6-<issue>-<slug>`, one per slice |
| **Route** | `/organizer` |
| **Mockup** | [09](../product/mockups/organizer/09-dashboard.png) |
| **Mockup questions** | Q-025, Q-026 in [questions.md](../decisions/questions.md); Q-029 for states without a mockup |
| **Role** | organizer |
| **Depends on** | F0 |

## Goal

Organizers see at a glance how sales are going and where to act.

## Owns

- `apps/web-app/src/features/organizer-dashboard/**`
- `apps/web-app/src/app/organizer/page.tsx`, `loading.tsx`, `error.tsx`

## Uses (from F0)

- API: `getOrganizerStats`, `listOrganizerEvents`
- Components: `OrganizerContainer`, `AccentHeading`, `StatusTag`, `EmptyState`, `ErrorState`, `VerifiedBadge` (see Q-014)

## What to build

1. **Header:** "My Events" with a welcome line, `VerifiedBadge` for verified organizers
   (otherwise the note "Not verified yet: the Tixora team reviews new organizers", Q-035), period filter (All, Upcoming, Past), and a **Create event** link.
2. **Four KPI tiles:** total revenue, tickets sold, active events, check-in rate. Each shows the change
   vs the last period.
3. **Revenue** line chart for the selected week, with an Export (CSV) button.
4. **Ticket types** donut with a legend (General, Early Bird, VIP) and the total.
5. **Your events** table: event, date, sold (progress + numbers), revenue, status, Edit link.

## Acceptance criteria

- **F6-AC1** Page content sits in `OrganizerContainer`, so it lines up exactly with the navbar on desktop.
- **F6-AC2** Charts are hand-built SVG (no chart library unless approved), flat colors, no gradients.
- **F6-AC3** Each chart has a text alternative: a summary sentence plus a visually hidden data table.
- **F6-AC4** Export downloads the week's revenue as CSV.
- **F6-AC5** Changes show an arrow and text ("↑ 12.4% vs last week"), never color alone.
- **F6-AC6** The table is a real `<table>` with a caption and scrolls sideways on small screens.
- **F6-AC7** A new organizer with no events sees an empty state ("Create your first event").

## Tests

- ~~**F6-T1** KPIs render (happy path)~~ Removed (R-TEST-5)
- ~~**F6-T2** Chart has an accessible summary (AC3)~~ Removed (R-TEST-5)
- **F6-T3** CSV export content (AC4)
- ~~**F6-T4** Empty state (AC7)~~ Removed (R-TEST-5)
- **F6-T5** Period filter changes the data

## Out of scope

Payouts, attendee export, teams with several organizers.
