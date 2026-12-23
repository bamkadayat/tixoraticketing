# F1 – Home

| | |
| --- | --- |
| **Agent** | web-agent (slice issues labelled `area:web`) |
| **Branch** | `feat/F1-<issue>-<slug>`, one per slice |
| **Route** | `/` |
| **Mockup** | [01](../product/mockups/attendee/01-home.png) |
| **Role** | everyone |
| **Depends on** | F0 |

## Goal

Visitors understand Tixora in seconds and start searching or browsing right away.

## Owns

- `apps/web-app/src/features/home/**`
- `apps/web-app/public/home/**` (city photos and the newsletter photo)
- `apps/web-app/src/app/(hero)/page.tsx`, `loading.tsx`, `error.tsx` (the `(hero)` layout itself is F0's)

## Uses (from F0)

- API: `listEvents`, `toggleSaved` (see Q-014)
- Components: `TicketCard`, `AccentHeading`, `DateBox`, `StatusTag`, `EmptyState`, `ErrorState`

## What to build

1. **Hero:** full-width concert photo (Q-036, replaced by the product owner's photo in #330) with a solid `primary` overlay, under the navbar.
   - Headline: "Find what's / happening in Norway" with "happening in Norway" in `amber` (Q-012)
   - Subline
   - Search form: text field, location select (Near me, All of Norway, Oslo, Bergen, Trondheim,
     Stavanger, Tromsø), a date range picker (quick options and a calendar, #292) and a Search button
   - No background video (removed in #330; Q-039 superseded)
2. **Popular events:** "POPULAR EVENTS" heading, previous/next buttons, 8 ticket cards (so the row scrolls on desktop too) with a save
   (heart) button, and a "See all" link to `/events` next to the arrows (#303).
   Then "Popular cities" (five city photos, no "See all") and the "Get event tips from Norway" banner (UI only).
3. **Discover. Book. Experience.:** three numbered steps.

## Acceptance criteria

- **F1-AC1** Search is a real form that works without JavaScript and goes to `/events?q=…&city=…`.
- **F1-AC2** "Near me" asks for location permission and falls back to "All of Norway".
- **F1-AC3** Previous/next scroll the card row, are disabled at the ends, and announce the position.
- **F1-AC4** The heart toggles saved state with `aria-pressed` and has an accessible name per event.
- **F1-AC5** "Sold out" and "Few left" are shown as text tags.
- **F1-AC6** No gradients or shadows. Hero text contrast is at least 4.5:1 over the overlay.
- **F1-AC7** Loading skeletons for the cards, and an error state with Retry.
- ~~**F1-AC-V1–V4**~~ Removed with the video (#330).

## Tests

- **F1-T1** Search form builds the right URL (AC1)
- ~~**F1-T2** Cards render from the mock API (happy path)~~ Removed (R-TEST-5)
- ~~**F1-T3** Heart toggles `aria-pressed` (AC4)~~ Removed (R-TEST-5)
- **F1-T4** Error state shows Retry (AC7)
- ~~**F1-T5**~~ Removed with the video (#330)
- **F1-T6** The newsletter banner validates the email and never claims a signup
- **F1-T7** A quick date option goes to Explore as `from` and `to` (the Oslo date maths is F0-T12, #298)

## Out of scope

AI smart search (M7), personalized recommendations.
