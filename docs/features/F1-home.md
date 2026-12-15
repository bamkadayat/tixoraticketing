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
- `apps/web-app/public/home/**` (the hero video, Q-039)
- `apps/web-app/src/app/(home)/page.tsx`, `loading.tsx`, `error.tsx` (the `(home)` layout itself is F0's)

## Uses (from F0)

- API: `listEvents`, `toggleSaved` (see Q-014)
- Components: `TicketCard`, `AccentHeading`, `DateBox`, `StatusTag`, `EmptyState`, `ErrorState`

## What to build

1. **Hero:** full-width photo (`features/home/hero.jpg`, Q-036) with a solid `primary` overlay and the floating pill nav.
   - Headline: "Find what's / happening in Norway" with "happening in Norway" in `amber` (Q-012)
   - Subline
   - Search form: text field, location select (Near me, All of Norway, Oslo, Bergen, Trondheim,
     Stavanger, Tromsø) and a Search button
   - 4 quick-search tags and a scroll hint
   - Background video (Q-039): a muted, looping crowd video behind the overlay, with a pause/play button.
     Reduced motion, Save-Data and no JavaScript keep the photo and load no video.
2. **Popular events:** "POPULAR EVENTS" heading, previous/next buttons, 8 ticket cards (so the row scrolls on desktop too) with a save
   (heart) button, and a "Discover more events" link to `/events`.
3. **Discover. Book. Experience.:** three numbered steps.

## Acceptance criteria

- **F1-AC1** Search is a real form that works without JavaScript and goes to `/events?q=…&city=…`.
- **F1-AC2** "Near me" asks for location permission and falls back to "All of Norway".
- **F1-AC3** Previous/next scroll the card row, are disabled at the ends, and announce the position.
- **F1-AC4** The heart toggles saved state with `aria-pressed` and has an accessible name per event.
- **F1-AC5** "Sold out" and "Few left" are shown as text tags.
- **F1-AC6** No gradients or shadows. Hero text contrast is at least 4.5:1 over the overlay.
- **F1-AC7** Loading skeletons for the cards, and an error state with Retry.
- **F1-AC-V1** The hero plays the loop muted and inline; text keeps ≥ 4.5:1 over the brightest frames.
- **F1-AC-V2** A pause button stops and restarts the video; its state is announced.
- **F1-AC-V3** Reduced motion and Save-Data show the photo and fetch no video.
- **F1-AC-V4** LCP stays the photo; no layout shift when the video starts.

## Tests

- **F1-T1** Search form builds the right URL (AC1)
- ~~**F1-T2** Cards render from the mock API (happy path)~~ Removed (R-TEST-5)
- ~~**F1-T3** Heart toggles `aria-pressed` (AC4)~~ Removed (R-TEST-5)
- **F1-T4** Error state shows Retry (AC7)
- **F1-T5** Reduced motion or Save-Data renders the photo and no video (AC-V3)

## Out of scope

AI smart search (M7), personalized recommendations.
