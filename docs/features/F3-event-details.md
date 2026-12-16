# F3 – Event details

| | |
| --- | --- |
| **Agent** | web-agent (slice issues labelled `area:web`) |
| **Branch** | `feat/F3-<issue>-<slug>`, one per slice |
| **Route** | `/events/[slug]` |
| **Mockup** | [04](../product/mockups/attendee/04-event-details.png) |
| **Mockup questions** | Q-025, Q-028 in [questions.md](../decisions/questions.md); Q-029 for states without a mockup |
| **Role** | everyone |
| **Depends on** | F0 |

## Goal

Attendees get everything they need to decide, and start booking with one clear button.

## Owns

- `apps/web-app/src/features/event-details/**`
- `apps/web-app/src/app/(hero)/events/[slug]/page.tsx`, `loading.tsx`, `error.tsx`, `not-found.tsx` (the `(hero)` layout puts the navbar over the full-width hero; checkout has its own `(checkout)` group, Q-042)

## Uses (from F0)

- API: `getEvent`, `getOrganizer` (Q-040), `toggleSaved`
- Components: `StatusTag`, `AccentHeading`, `EmptyState`, `ErrorState`, `VerifiedBadge` (see Q-014)

## What to build

1. **Hero:** photo with a solid overlay, back link, tags (category, duration, accessibility), title with
   an accent second line, date range and venue.
2. **Price card:** "Starting from NOK …", save and share buttons, tickets left with a progress bar and
   "% sold", a perforated divider, a **Get tickets** link to `/events/[slug]/checkout`, and trust lines.
3. **About**, **Highlights** (icon tiles), **Organizer** card (with `VerifiedBadge` if the owner has
   verified the organizer, Q-035), **Accessibility** list (✓ / ✗ with text).
4. **Ask about this event:** UI only until M7. A static example answer with a source line; the input
   is disabled with the note "Coming soon".

## Acceptance criteria

- **F3-AC1** Get tickets is disabled with a visible reason when the event is sold out, paused or not on
  sale yet (e.g. "On sale Feb 1").
- **F3-AC2** Dates and times show in the event's time zone; prices in the event's currency.
- **F3-AC3** The progress bar has `role="progressbar"`, a value and visible text.
- **F3-AC4** Share uses the Web Share API when available; otherwise it copies the link and shows a toast.
- **F3-AC5** The page loads by slug or id (Q-018); an unknown one shows Not Found. The page sets its title and meta description.
- **F3-AC6** On mobile the layout stacks, with the price card directly under the hero.

## Tests

- ~~**F3-T1** Renders the event data (happy path)~~ Removed (R-TEST-5)
- **F3-T2** Get tickets is disabled when sold out (AC1)
- ~~**F3-T3** Save toggles (`aria-pressed`)~~ Removed (R-TEST-5)
- **F3-T4** Unknown id shows Not Found (AC5)

## Out of scope

Real answers from the event assistant (M7), reviews.
