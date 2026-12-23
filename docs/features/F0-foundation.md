# F0 – Foundation

| | |
| --- | --- |
| **Agent** | foundation-agent (slice issues labelled `area:shared`) |
| **Branch** | `feat/F0-<issue>-<slug>`, one per slice |
| **Route** | none (layouts and route stubs for all) |
| **Mockup** | [all](../product/mockups/) |
| **Mockup questions** | Q-022, Q-023, Q-024, Q-025, Q-026 in [questions.md](../decisions/questions.md); Q-029 for states without a mockup |
| **Depends on** | nothing. Runs alone, before every other feature. |

## Goal

Build everything shared, so feature agents never need to touch shared code: monorepo, design tokens,
shared types, mock API, UI parts, layouts and empty route stubs.

## Owns

Everything outside `apps/web-app/src/features/*`. Route folders get placeholder pages only.

## Tasks

Commit after each numbered task.

1. **Monorepo:** the root tooling already exists (M1, #7): TypeScript strict, ESLint (`no-explicit-any`,
   `max-lines` 150, `max-depth` 3), Prettier, Vitest, knip and the scripts `typecheck`, `lint`, `format`,
   `format:check`, `test`, `knip`. F0 adds the `apps/web-app` and `packages/shared` packages (package name
   `@tixora/shared`, import alias `@/`), the `dev` and `build` scripts, a bundle report (`pnpm analyze`:
   the analyzer built into Next.js for Turbopack; `@next/bundle-analyzer` is webpack-only), and import-boundary lint rules. Check every new version per R-DEP.
2. **Next.js app** on port 3004 with Tailwind and shadcn/ui.
3. **Design tokens** with `@theme` in `globals.css` (Tailwind 4 has no config file), exactly as in [R-DESIGN](../engineering/rules.md#r-design--design-system)
   (colors, radius). Load Outfit and Inter with `next/font`. Turn off shadcn shadows. No gradients anywhere.
4. **shadcn components:** button, input, label, select, textarea, checkbox, radio-group, dialog, sheet,
   tabs, table, skeleton, alert, progress, dropdown-menu, sonner, toggle-group.
5. **Shared types and Zod schemas** in `packages/shared` (see [Data model](#data-model)). Types listed without
   fields get them from what F6, F8 and F9 display; the human reviews them in this PR (Q-017).
6. **Mock API** in `lib/api` (see [Mock API](#mock-api)).
7. **Format helpers** in `lib/format`: `formatMoney(money)`, `formatDate`, `formatDateTime`,
   `formatRange`, `orderStatusLabel`, `eventStatusLabel`, `eventBadges(event)` ("Few left" under 10% left,
   "New" within 7 days of publishing, Q-026), `tierAccent(index)` (`blue-dark`, `amber`, `primary`, `sky`, Q-026). Dates always in the event's time zone, using
   `Intl.DateTimeFormat`. (See Q-011.)
8. **Layouts:**
   - Attendee pill nav: logo, Explore, Calendar, My tickets, avatar or Sign in
   - Organizer pill nav: Organizer badge, My events, Create event, Check-in
   - Owner layout with a dark sidebar
   - Footer, a skip link on every layout, a dev-only role switcher
   - **Organizer width rule:** navbar and page content share one `OrganizerContainer`
     (`max-width: 1180px`, `padding-inline: 24px`), so both are exactly 1132px wide on desktop and
     shrink together. The navbar uses `width: 100%` and `box-sizing: border-box`, with no fixed width
     or height, so its items can wrap on small screens.
9. **Common components:** `TicketCard`, `Perforation`, `StatusTag`, `DateBox`, `AccentHeading`
   (light + bold words with an accent word), `QrCode` (a real, scannable QR code drawn with `lean-qr`, Q-034),
   `EmptyState`, `ErrorState`, `LoadingGrid`, `QuantityStepper` (− 2 + for ticket tiers), `StepList` (step sidebar), `VerifiedBadge` ("Verified organizer", Q-035).
10. **Route stubs** for every route in [the product overview](../product/overview.md#screens), each rendering its `h1`.
11. **Testing setup** (Vitest + RTL + jsdom) and **CI** (GitHub Actions: install, typecheck, lint, test).
12. **Repo docs:** `CLAUDE.md`, `docs/` and the PR template are in the repo.

## Data model

Times are UTC ISO strings. Money is a `Money` object with an integer amount in minor units (Q-006).

| Type | Fields |
| --- | --- |
| `Role` | `"attendee" \| "organizer" \| "owner"` |
| `Venue` | `id, name, address, city: City, postalCode, lat, lng, accessibility: { stepFree, hearingLoop, accessibleToilet, quietZone, notes? }` |
| `Money` | `{ amount, currency }`: `amount` is an integer in minor units (øre for NOK), e.g. `{ amount: 39500, currency: "NOK" }` (Q-006) |
| `TicketTier` | `id, name, price: Money, quantity, sold, salesStart?, salesEnd?` |
| `EventDate` | `id, doorsAt?, startsAt, endsAt, remaining` (multi-day events have several) |
| `Event` | `id, slug, title, description, category, genre?, highlights, coverImage, coverAlt (Q-030), venue, dates, tiers, organizerId, status, publishedAt?, ageLimit?, timeZone, currency` (`timeZone` = `"Europe/Oslo"`, `currency` = `"NOK"` for now) |
| `City` | `"Oslo" \| "Bergen" \| "Trondheim" \| "Stavanger" \| "Tromsø"` (Q-016) |
| `Category` | `"concert" \| "club_night" \| "festival" \| "conference" \| "arts_culture" \| "food_drink"` (Q-023). `genre` is free text, e.g. "Jazz" |
| `EventStatus` | `"draft" \| "scheduled" \| "on_sale" \| "paused" \| "sold_out" \| "ended"` |
| `Organizer` | `id, name, verified` |
| `User` | `id, name, email, role, loginMethods: ("google" \| "email")[]` |
| `Order` | `id, eventId, dateId, lines: { tierId, quantity }[], total: Money, fee: Money, status, createdAt` |
| `OrderStatus` | `"pending_payment" \| "paid" \| "confirmed" \| "failed" \| "expired"` |
| `Ticket` | `id, orderId, code, tierName, holderName, status: "valid" \| "used", usedAt?` |
| `Hold` | `id, eventId, dateId, lines, fee: Money, expiresAt` (fee from the API, Q-022) |
| `OrganizerStats`, `QueueStats`, `FailedJob`, `WebhookEvent` | Fields not specified yet. Define them from what F6 and F9 show. (See Q-017.) |

## Mock API

- A `TicketingApi` interface plus a mock implementation. Features import only from `@/lib/api`.
- Fixtures: 10–12 events in Oslo, Bergen, Trondheim, Stavanger and Tromsø, including one 3-day festival.
- Every call waits 300–800 ms.
- `?mockError=1` in the page URL makes calls fail, to test error states.
- The mock follows the API contract in [questions.md](../decisions/questions.md), so the real API can replace it:
  - errors use the shared shape `{ code, message, details? }` (Q-002)
  - every write call takes an idempotency key (Q-003)
  - lists return `{ items, nextCursor }` (Q-004); filters follow the shared schema (Q-005)
  - money is `Money`, times are UTC with the event's `timeZone` (Q-006)
  - `createOrder` returns `pending_payment` and a checkout URL; the order turns `confirmed` 2–4 s later (Q-001)

| Area | Methods | Used by |
| --- | --- | --- |
| Session | `signIn(method)`, `requestMagicLink(email)`, `signOut()`, `getSession()` | F10, F4 |
| Events | `listEvents(filters)`, `getEvent(idOrSlug)`, `getOrganizer(id)` (Q-040), `toggleSaved(eventId)` | F1, F2, F3, F5 |
| Checkout | `quoteCart(eventId, dateId, lines)` (Q-041), `createHold(eventId, dateId, lines)`, `getHold(id)`, `releaseHold(id)`, `createOrder(holdId, attendee)`, `getOrder(id)` | F4 |
| Tickets | `listMyTickets(tab)` | F5 |
| Organizer | `getOrganizerStats()`, `listOrganizerEvents()`, `getEventDraft(id)`, `saveEventDraft(draftId, step, data)`, `publishEvent(id, when)` (Q-033) | F6, F7, F8 |
| Check-in | `checkInTicket(eventId, code)` (result: valid, already used, not valid, wrong event – see Q-017), `getCheckInSummary(eventId)` (Q-032) | F8 |
| Operations | `getQueueStats()`, `listFailedJobs()`, `retryFailedJob(id)`, `listWebhookEvents()`, `listRecentOrders()` | F9 |


## Acceptance criteria

AC5, AC6 and the tests below were added when these docs were written, to make tasks 6 and 8 checkable.

- **F0-AC1** `pnpm dev` runs on port 3004, and every route renders its stub inside the right layout.
- **F0-AC2** Skip link, navigation and role switcher work with keyboard only.
- **F0-AC3** `grep -r "gradient\|shadow" apps/web-app/src` finds nothing, except disabled shadcn internals.
- **F0-AC4** `pnpm test`, `pnpm typecheck` and `pnpm lint` pass, locally and in CI.
- **F0-AC5** Organizer navbar and content are the same width at 1280 px (1132px) and shrink together.
- **F0-AC6** The mock API waits 300–800 ms and fails on `?mockError=1`.

## Tests

- ~~**F0-T1** Each route stub renders one `h1` in the right layout (AC1)~~ Removed (R-TEST-5)
- ~~**F0-T2** Skip link moves focus to the main content (AC2)~~ Removed (R-TEST-5)
- **F0-T3** Format helpers: `{ amount: 39500, currency: "NOK" }` → "NOK 395" style text, dates in Europe/Oslo (task 7)
- **F0-T4** Mock API returns an error when `mockError` is set (AC6)
- **F0-T5** Footer signup is UI only, never claims success, and shows on every page (#284, #301)
- **F0-T6–T11** Date range picker: typed dates, invalid dates, end before start, quick options, Apply, Cancel/Escape (#291)
- **F0-T12–T14** Quick options in Oslo time, trigger names the option, disabled picker (#298)
- **F0-T15** Only the current navbar link has `aria-current` (#305)

## Out of scope

Feature screens (F1–F10), real backend, login, payments.
