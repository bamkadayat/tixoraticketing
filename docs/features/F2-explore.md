# F2 – Explore

| | |
| --- | --- |
| **Agent** | web-agent (slice issues labelled `area:web`) |
| **Branch** | `feat/F2-<issue>-<slug>`, one per slice |
| **Route** | `/events` (calendar: `/events?view=calendar`) |
| **Mockup** | [02](../product/mockups/attendee/02-explore.png) (grid, list), [03](../product/mockups/attendee/03-calendar.png) (calendar) |
| **Mockup questions** | Q-023, Q-026, Q-028 in [questions.md](../decisions/questions.md); Q-029 for states without a mockup |
| **Role** | everyone |
| **Depends on** | F0 |

## Goal

Attendees find the right event fast, in the view that suits them: grid, list or month calendar.

## Owns

- `apps/web-app/src/features/explore/**`
- `apps/web-app/src/app/(hero)/events/page.tsx` and `loading.tsx` (moved from `(attendee)` in #310 so the header photo band spans the page; `(hero)/error.tsx` covers errors)
- `apps/web-app/public/explore/**`

## Uses (from F0)

- API: `listEvents(filters)`
- Components: `TicketCard`, `AccentHeading`, `StatusTag`, `EmptyState`, `ErrorState`, `LoadingGrid`

## What to build

As an attendee:

1. I search by text and sort by date, price or popularity.
2. I filter by category (the six shared categories, Q-023), city, max price and accessibility (step-free, hearing loop, quiet).
3. I switch between three views:
   - **Grid:** ticket cards
   - **List:** wide cards with a description and "Get tickets"
   - **Calendar:** month grid with event chips, Month/Week/Day switch and a category legend (same six categories)
4. I see "Showing N events" update as I filter.

## Acceptance criteria

- **F2-AC1** Search, filters, sort and view all live in the URL:
  `?q=&category=&city=&from=&to=&maxPrice=&stepFree=&hearingLoop=&quiet=&sort=&view=` (Q-005, Q-013).
  The calendar uses `from` and `to` for the visible month.
- **F2-AC2** Filters are a labelled form: a sidebar on desktop, a sheet on mobile, with "Clear all".
- **F2-AC3** The view switcher is a toggle group with `aria-pressed`. Calendar is `view=calendar` on the same route.
- **F2-AC4** Calendar: weeks start on Monday, today is marked with text, each day cell has an
  accessible label ("January 17, 2 events"), chips link to the event, arrow keys move between days.
- **F2-AC5** The results count is in a polite live region.
- **F2-AC6** Empty state with "Clear filters".
- **F2-AC7** Grid has 1/2/3 columns at 360/768/1280 px. List cards stack on mobile.

## Tests

- **F2-T1** A filter updates the URL and the results (AC1)
- **F2-T2** Switching views keeps the filters (AC1, AC3)
- **F2-T3** Calendar shows events on the right days (AC4)
- **F2-T4** Empty and error states (AC6)
- **F2-T5** Keyboard: arrow keys move between calendar days (AC4)

## Out of scope

Natural-language "Smart search" (M7: show the input, treat it as plain text), map view.
