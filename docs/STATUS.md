# Project status

> **Where the project is right now, and what is done.** The only place status is kept: update it in the PR that changes it.

Last updated: 2026-12-23

## Now

**Milestone: M5 – Authentication** (not started). M4 is done (tag `v0.4.0`): the live site buys tickets with a Stripe test card, end to end.
**Next step:** plan M5 (F10 sign-in and its backend; compare mockup 00 with F10 first). In flight from M4 polish: the date range picker (#291, then #292 in the hero search) and radius tokens (#293).

## Milestones

| Milestone | Goal | Tag | Status |
| --- | --- | --- | --- |
| **M0 – Foundations** | Contract decisions, ADRs, briefs aligned with mockups | – | **In progress** |
| M1 – Walking skeleton | Monorepo, CI/CD, Azure, Neon; a health page web → API → database, live | `v0.1.0` | Done |
| M2 – Foundation UI | F0: tokens, layouts, shared components, typed mock API | `v0.2.0` | Done |
| M3 – Purchase journey UI | F1–F5 against the mock | `v0.3.0` | Done |
| M4 – Real purchase path | Holds, idempotent orders, Stripe, webhooks, outbox, worker; load test | `v0.4.0` | Done |
| **M5 – Authentication** | F10 + backend: email links, then Google | `v0.5.0` | **Not started** |
| M6 – Organizer and owner | F6–F9 on the real API, live updates (SSE) | `v0.6.0` | Not started |
| M7 – AI features | Smart search and event assistant, with evaluation sets | `v0.7.0` | Not started |
| M8 – Hardening and launch | Accessibility audit, security review, monitoring, demo | `v1.0.0` | Not started |

Status values: Not started · In progress · Done (release tag pushed).

## M0 checklist

**Repository setup**

- [x] Folder structure with placeholders
- [x] Docs: product overview, rules, feature briefs F0–F10, questions, workflow
- [x] Agents: web, api, foundation, review (`.claude/agents/`)
- [x] `CLAUDE.md` and pull request template
- [x] Code quality, dependency and performance rules (R-CODE, R-DEP, R-PERF)
- [x] AI attribution turned off (`.claude/settings.json`)
- [x] Branch protection on `main`: pull requests only, squash merge
- [x] GitHub labels created (`area:*`, `type:*`)
- [x] GitHub milestones M0–M8 created

**Decisions**

- [x] ADR-001 to ADR-008 drafted
- [x] ADR-001 to ADR-008 accepted
- [x] Mockups 01–12 compared with the briefs (differences are Q-021 to Q-029)
- [ ] Mockup 00 (sign-in) compared with F10
- [ ] Open and proposed questions decided (list below)
- [ ] Plan doc suggestions accepted or rejected
- [x] Backend briefs B1–B5 written (needed before M4)
- [ ] Parent issue created for each brief

## M1 checklist

- [x] Monorepo tooling: TypeScript 6, ESLint, Prettier, Vitest, knip; Node 26, pnpm 12 (#7)
- [x] CI workflow on every pull request (#9)
- [x] Required status check "Checks" on `main`
- [x] Express API with `GET /api/v1/health` (#11)
- [x] Next.js web app with a `/health` page that calls the API (#13)
- [x] The API health check reaches the database: PostgreSQL 18 in Docker, Prisma in `packages/db` (#15)
- [x] Docker images for web and API, built in CI (#17)
- [x] Neon database for the deployed app (ADR-005); connection strings in Key Vault
- [x] Azure resources: plan, two apps, Key Vault, deploy identity (Germany West Central)
- [x] Deploy workflow: after CI on `main`, smoke test and rollback (#19)
- [x] Custom domains and HTTPS certificates (Cloudflare DNS)
- [x] Live on `billett.bamtechs.com`, tag `v0.1.0`

## Features

All briefs are written. F0–F5 are merged; F6–F10 come with M5 and M6.

| ID | Feature | Milestone | Agent | Open questions | Parent issue | Status |
| --- | --- | --- | --- | --- | --- | --- |
| [F0](features/F0-foundation.md) | Foundation | M2 | foundation-agent | – | #21 | Merged |
| [F1](features/F1-home.md) | Home | M3 | web-agent | – | #78 | Merged |
| [F2](features/F2-explore.md) | Explore | M3 | web-agent | Q-005, Q-013, Q-028 | #98 | Merged |
| [F3](features/F3-event-details.md) | Event details | M3 | web-agent | Q-028 | #123 | Merged |
| [F4](features/F4-checkout.md) | Checkout | M3 | web-agent | Q-029 | #149 | Merged |
| [F5](features/F5-my-tickets.md) | My tickets | M3 | web-agent | Q-028 | #176 | Merged |
| [F6](features/F6-organizer-dashboard.md) | Organizer dashboard | M6 | web-agent | – | – | Not started |
| [F7](features/F7-event-editor.md) | Event editor | M6 | web-agent | Q-027, Q-028 | – | Not started |
| [F8](features/F8-check-in.md) | Check-in | M6 | web-agent | Q-028 | – | Not started |
| [F9](features/F9-operations.md) | Operations | M6 | web-agent | Q-028 | – | Not started |
| [F10](features/F10-sign-in.md) | Sign in | M5 | web-agent | – | – | Not started |
| [B1](features/B1-data-events.md) | Data model and events API | M4 | api-agent | Q-049 | #202 | Merged |
| [B2](features/B2-holds-stock.md) | Holds and stock | M4 | api-agent | Q-050 | #218 | Merged |
| [B3](features/B3-orders-checkout.md) | Orders and Stripe Checkout | M4 | api-agent | Q-051 | #229 | Merged |
| [B4](features/B4-webhooks-worker.md) | Stripe webhooks, outbox and worker | M4 | api-agent | – | #244 | Merged |
| [B5](features/B5-web-real-api.md) | Web app on the real API | M4 | foundation, web-agent | – | #260 | Merged |
| [B6](features/B6-auth.md) | Sign-in backend | M5 | api-agent, foundation | – | – | Not started |

Status values: Not started · In progress (first slice open) · In review · Merged (parent issue closed).
Q-029 (states without a mockup) applies to every feature.

## Decisions waiting for you

| What | IDs | Needed before |
| --- | --- | --- |
| Event link field in the editor, mockup extras, missing states | Q-027, Q-028, Q-029 | M6 |

Details and the "default for now" for each: [decisions/questions.md](decisions/questions.md).

## Log

Newest first. One line per finished piece of work.

- 2026-12-23 – M4 done: tag `v0.4.0` on 7b44a53. B5 closed (#260): live test card payment confirmed (B5-AC2); confirmation page says only what is true on the real API and shows a short order number (#288)
- 2026-12-23 – Home: steps row with icon tiles, "Get event tips from Norway" banner (UI only, no request) with a mountain photo whose fade is baked into the image (#270, #283), Popular cities with five Unsplash photos (#280), arrow prev/next buttons (#285), date field in the hero search (#273). Explore grid and list keep the date range as a removable chip (#272)
- 2026-12-23 – Shared: footer redesign for desktop and mobile, only working links, signup off the home page (#284); logo link name matches its visible text (#275); journey 2 waits for the checkout title after a sold-out refresh, a Next.js 16.5.1 gap of about 300 ms (#276)
- 2026-12-23 – Decided: event cover photos come from dashboard uploads once the API supports them, no stock photos; footer shows no Support links or social icons until those exist
- 2026-12-22 – B5: end-to-end journeys 1 and 2 with Playwright and axe in CI (#263, PR #271); payment note gives the test card (#268)
- 2026-12-22 – B5: HTTP client behind `@/lib/api`, the real API when `API_URL` is set (#261, PR #266); Pay redirects to Stripe Checkout (#262, PR #267). Dev dependencies `@playwright/test` and `@axe-core/playwright` approved for #263
- 2026-12-18 – Production database (#205): Neon role `tixora_app` (read, insert, update; `statement_timeout` 5s) for the apps, the owner role for migrations only; Deploy runs `prisma migrate deploy` first (#257); rule R-MIG-11 and a manual "Seed demo data" workflow put the 12 demo events in production (#259). B1 closed (#202)
- 2026-12-18 – B4 – Stripe webhooks, outbox and worker done (#244): `orders.stripe_payment_intent_id` (#245), signed and deduplicated webhooks (#246), Postgres job runner with `issue-tickets` and worker health (#247), `refund-order` (#248). Worker live on Azure as `tixora-worker` (#249); production webhook destination and secret in Key Vault. End to end with `stripe listen`: test card payment, order confirmed, tickets issued once, stock 42 → 40
- 2026-12-17 – B3 – Orders and Stripe Checkout done (#229): contract Q-051 (#230), `orders.checkout_url` (#232), shared idempotency helpers (#238), `POST /orders` with Checkout outside any transaction (#233), `GET /orders/:id` and a real test-mode run: 116,000 øre NOK, equal to the quote (#234). Production reads `STRIPE_SECRET_KEY` from Key Vault; migration checks no longer cancel each other (#236)
- 2026-12-17 – B2 – Holds and stock done (#218): create, get and release holds with idempotency keys and atomic stock (#221), expiry worker and release on read (#222), k6 load test: 500 buyers for 100 tickets gave exactly 100 holds and 400 SOLD_OUT (#223). Shared contract Q-050 (#219)
- 2026-12-17 – B1 code done (#202): Postgres 18 schema and first migration (#203), seed and 2,000-event large seed (#206), event, organizer and quote endpoints (#204), events list with search, keyset and sort (#213). Shared contract Q-049 (#211). All list queries under 2 ms in the database on the large seed. Rules R-DB and R-MIG with lint, CI and Claude Code guards (#200)
- 2026-12-17 – M4 started: backend briefs B1–B5, R-SQL rules (since replaced by R-DB and R-MIG; clean schema, indexed queries, no SQL injection), Q-044–Q-048 (Postgres queue first, My tickets on the mock until M5, no emails yet, k6, Stripe settings)
- 2026-12-16 – M3 done: tag `v0.3.0`. F2 week/day views and category colours (#113) closed as not planned: the month view is enough
- 2026-12-16 – F5 – My tickets done (#176): tabs, order stubs, empty states (#177), real QR codes with lean-qr (#178), Add to calendar `.ics`, directions, share (#179), ticket pass dialog (#180); mock seeds saved events and sorts by date (#190)
- 2026-12-16 – F4: Review and pay redesign from mockups 06b/06c with a three-step stepper (Q-043): desktop (#183), mobile with a sticky Pay bar (#184)
- 2026-12-16 – F4 – Checkout done (#149): checkout as a page (Q-042), tickets and live cart (#151, #166), hold on Continue (#157), details and Pay (#152), countdown and release (#170), waiting and confirmation (#153); `quoteCart` in the mock (#155)
- 2026-12-16 – F3 – Event details done (#123): event page and hero (#124), price card (#125), about, organizer, accessibility and ask (#126)
- 2026-12-16 – Shared: two-colour headings keep the space between their parts for screen readers (#174); home and hero spacing fixes (#142, #145, #147)
- 2026-12-16 – F3 – Event details started: parent #123, slices #124–#126
- 2026-12-15 – F1: hero background video, 4 s Pexels loop with pause button; photo for reduced motion, Save-Data and no JS (Q-039, #119); Dockerfile copies `public/` (#121)
- 2026-12-15 – F2 – Explore done (#98): results, search and sort (#99), filters (#100), grid and list views (#101), month calendar (#102, fixes #117). Week/day views moved to #113
- 2026-12-15 – Shared: perforation fits narrow cards (#108), solid focus rings at 5.03:1 (#111), Calendar nav link marks the current page (#114)
- 2026-12-15 – F1 – Home done (#78): hero, popular events, steps. Shared: heading level for empty/error states, LoadingGrid columns (#96)
- 2026-12-15 – F0: `?mockError=1` also fails mock calls made on the server, in development (#88)
- 2026-12-15 – F1: hero and search form (#79). Shared fixes: AccentHeading `id`, blank filters mean "not set" (Q-037), knip tidy (#86)
- 2026-12-15 – F0: home layout with the navbar floating over a full-width main, for the F1 hero (#83)
- 2026-12-15 – M2 done: F0 complete (#21 closed after checking every task and acceptance criterion); tag `v0.2.0`
- 2026-12-15 – F0: import-boundary lint rules (features, shared code, mock), proven with illegal and legal samples (#74)
- 2026-12-15 – F0: bundle report with the built-in `next analyze` (`pnpm analyze`, port 3005), no dependency (#72)
- 2026-12-15 – F0: component tests (`*.test.tsx`) run in jsdom with React Testing Library and user-event (#70)
- 2026-12-15 – Q-035: BankID dropped; Google or email link for every role; owner by allowlist; owner-granted Verified organizer (#68)
- 2026-12-15 – F0: no generated AGENTS.md (`agentRules` and `experimental.agentUpgrade` off); Q-034 lean-qr for F5 (#66)
- 2026-12-15 – F0: phone menu as a full-width sheet from the right, with Menu and Close labels; nav links 16px (#64)
- 2026-12-15 – F0: navbar and mobile menu without border (#62)
- 2026-12-15 – F0: mobile menu with a smooth slide for both navbars (#59)
- 2026-12-15 – F0: QuantityStepper and StepList; Stepper split in the docs (#57)
- 2026-12-15 – F0: QrCode placeholder pattern from the ticket code (#55)
- 2026-12-15 – F0: TicketCard, Perforation, CoverImage with a fallback, `categoryLabel` (#53)
- 2026-12-15 – F0: AccentHeading, StatusTag, DateBox, VerifiedBadge, EmptyState, ErrorState, LoadingGrid (#51)
- 2026-12-15 – F0: not found page with HTTP 404 (#49)
- 2026-12-15 – F0: organizer and owner layouts, `OrganizerContainer`, their route stubs; footer stays at the bottom on short pages (#47)
- 2026-12-15 – F0: attendee layout, footer, skip link, dev role switcher, attendee route stubs, root `pnpm dev` (#45)
- 2026-12-15 – F0: format helpers for money, Oslo dates, status labels, badges and tier accents (#43)
- 2026-12-15 – F0: editor step schemas, event drafts and publishing in the mock API (Q-033) (#41)
- 2026-12-15 – F0: mock API organizer stats, check-in (with `getCheckInSummary`, Q-032) and operations (#39)
- 2026-12-15 – F0: mock API checkout (holds, orders, idempotency) and My tickets (#37)
- 2026-12-15 – F0: required cover alt text on events; cover upload limits decided (Q-030, Q-031) (#34)
- 2026-12-15 – F0: mock API core, 12 event fixtures, session and events methods (#32)
- 2026-12-15 – F0: shared types and Zod schemas in `@tixora/shared` (#30)
- 2026-12-15 – F0: the remaining 16 shadcn components on the design tokens; `gray-400` for form-field borders (#28)
- 2026-12-15 – F0: shadcn/ui set up on the design tokens, Button (#26)
- 2026-12-15 – Live on Azure: `billett.bamtechs.com/health` reaches the API and Neon (#19)
- 2026-12-15 – F0: Tailwind 4, design tokens and fonts (#22)
- 2026-12-14 – Docker images for web (215 MB) and API (351 MB), non-root, built on every PR (#17)
- 2026-12-14 – Local PostgreSQL 18 in Docker and Prisma; `/api/v1/health` and `/health` report the database (#15); comments are `/* … */` (R-CODE-15)
- 2026-12-14 – Web app with a `/health` page that calls the API (#13); CI also runs `pnpm build`
- 2026-12-14 – API health endpoint `GET /api/v1/health` (#11)
- 2026-12-14 – CI runs all checks on every pull request (#9); "Checks" is required on `main`
- 2026-12-14 – M1 started: monorepo tooling (#7); GitHub labels and milestones created
- 2026-12-14 – ADR-002, 003, 004, 006, 007, 008 accepted with three fixes (abandoned Stripe sessions, worker health endpoint, demo owner login); Q-009 and Q-010 decided
- 2026-12-14 – ADR-001 (monorepo) and ADR-005 (database) accepted
- 2026-12-14 – Decided Q-016 (area = city), Q-017 (F0 defines types), Q-018 (slug links), Q-026 (badges, tier colors); F0 has no open questions
- 2026-12-14 – 15 render-only brief tests marked Removed (R-TEST-5)
- 2026-12-14 – Test rules rewritten (R-TEST: few, focused, crucial); Turborepo dropped for now (ADR-001)
- 2026-12-14 – README project structure uses `web-app` and `api-server`
- 2026-12-14 – Decided Q-021 (two-step checkout), Q-022 (fee from API), Q-023 (six categories), Q-024 (orange logo), Q-025 (soft status colors)
- 2026-12-14 – Mockups compared with briefs; Q-021 to Q-029 added
- 2026-12-14 – ADR-001 to ADR-008 drafted (Proposed)
- 2026-12-14 – Branch protection on `main`; AI attribution turned off
- 2026-12-14 – Code quality, dependency and performance rules added
- 2026-12-14 – Docs restructured; four agents defined; pull request template with traceability
