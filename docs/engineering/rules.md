# Rules for every task

> **Rules every task follows.** Briefs do not repeat them. Cite a rule as section and number, e.g. "breaks R-OWN-2".

## R-DESIGN – Design system

Flat design: **no gradients and no box shadows.** Depth comes from solid blocks, 1px borders and spacing.

| Token (Tailwind name) | Hex | Use |
| --- | --- | --- |
| `primary` | `#05203B` | Text, dark ticket cards, headers, overlays, text on `action` and `amber` |
| `leaf` | `#0A2A3E` | Dark photo placeholders, footer details |
| `blue` | `#2192B4` | Large text, icons, chart fills |
| `blue-dark` | `#1A7896` | Links, secondary buttons (white text), active states, accent words on white |
| `sky` | `#86C3E0` | Tags, chips, chart fills, light text on dark |
| `mist` / `mist-light` | `#B9DCEC` / `#E6F3F9` | Light text on dark, soft badges |
| `amber` | `#FBB03B` | Category tags, highlights, accent words on dark, chart fills |
| `action` | `#F77F27` | Primary actions (Get tickets, Continue, Pay), always with `primary` text |
| `white` | `#FFFFFF` | Page and card backgrounds |
| `gray-50` / `gray-200` / `muted` | `#F5F7FA` / `#E1E6EC` / `#4F5B66` | Section tints, borders, secondary text |
| `gray-400` | `#808C99` | Borders of form fields only (input, select, checkbox, radio): 3:1 on white, `gray-50` and `mist-light` (WCAG 1.4.11) |
| `success` / `warning` / `danger` | `#166534` / `#92400E` / `#B91C1C` | Status text, always with a word |
| `success-soft` / `warning-soft` / `danger-soft` | `#DCFCE7` / `#FEF3C7` / `#FEE2E2` | Backgrounds of status badges and result cards, always with the matching status color as text (Q-025) |

1. Never invent colors in a feature. Use the tokens.
2. Fonts: **Outfit** for headings (`font-heading`; mix light and bold in big headlines), **Inter** for body and UI (`font-sans`).
3. White backgrounds everywhere. Big headlines put one accent word in `blue-dark` (on white) or `amber` (on dark).
4. Radius: 12px for controls (`rounded-control`), 18px for cards (`rounded-card`), 24px for dialogs (`rounded-dialog`).
   Tokens live in `apps/web-app/src/app/globals.css` (`@theme`); Tailwind's default colors, radii and shadows are
   removed, and `pnpm design:check` fails on any gradient or shadow class.
5. Navigation is a floating white pill bar.
6. Ticket-style card: dark `primary` card, photo on top, category tag, date box, title, venue, and a
   perforated bottom edge (a row of punched circles made from plain elements, not gradients).
7. Logo: ticket-shaped mark in `action` with a `primary` "T" (Q-024), "Tixora" in Outfit 800, a small uppercase "TICKETING" line below.
8. shadcn/ui components live in `apps/web-app/src/components/ui` (added with `pnpm dlx shadcn@<version> add`, then
   adjusted). Their color names map onto these tokens in `globals.css`. `primary` and `muted` keep their R-DESIGN
   meaning, so replace shadcn's `bg-muted` with `bg-gray-50`, make the default button `bg-action text-primary`,
   and remove every `dark:` class (no dark mode).
9. Organizer pages: navbar and content share one container (max 1180px, 24px side padding), so they
   are exactly the same width on desktop. Use `OrganizerContainer` from `components/layout`.

## R-OWN – Ownership (prevents conflicts between agents)

1. Change only the files your brief lists under **Owns**: your feature folder and your route folder.
2. Never edit `components/*`, `lib/*`, `packages/shared`, `package.json`, Tailwind or other config in a
   feature task. These belong to F0.
3. Features never import from other features. Allowed imports: `@/components/*`, `@/lib/*`,
   `@tixora/shared` and your own feature folder. Link to other features with URLs only. Inside a feature,
   import from parent folders as `@/features/<name>/…`, not `../`. `pnpm lint` enforces all of this.
4. Need a shared component, type, API method or dependency? Don't add it. List it under
   "Requests for shared changes" in your PR and use a local version in your feature meanwhile.
5. Route files stay thin: read params, fetch data, render the feature's top component.

## R-CODE – Code

1. TypeScript strict. No `any`. No non-null assertion without a comment saying why.
2. Functional components and hooks. Components ≤ 100 lines, files ≤ 150 lines, one component per file.
3. Server Components by default. `"use client"` only where interaction needs it, as deep in the tree as possible.
4. Explicit `type XxxProps`. No prop drilling deeper than two levels.
5. Statuses come from shared types and label helpers, never magic strings.
6. Money is `{ amount, currency }` with an integer amount in minor units (øre), shown with `formatMoney(money)`. Dates with `formatDate()` / `formatDateTime()`. (Q-006)
7. Dependencies follow [R-DEP](#r-dep--dependencies). Feature slices never add one: they request it in the PR (R-OWN-4).
8. Comments explain *why*, not what. Link decisions: `// ADR-002: stock is changed with one atomic update`.
9. Build only what the slice's acceptance criteria need. No speculative options, flags or abstractions.
10. No unused code: variables, exports, files, props, dependencies or commented-out blocks.
11. One job per function and component. Functions under about 40 lines (components: R-CODE-2), at most 3 levels of nesting.
12. Name things for what they do. No `utils.ts` dumping grounds: keep helpers next to the feature that uses them.
    A helper moves to `lib/` only when a second feature needs it, through a shared-change request (R-OWN-4).
13. Follow existing patterns in the repo before inventing new ones. Reuse before you write.
14. Delete before you finish: re-read your diff, remove anything the slice doesn't use, and run `pnpm knip`.
15. Comments use block syntax `/* … */`, also for one line; never `//`. The only exception is a file
    format that has no block comments, like `schema.prisma`.

## R-DEP – Dependencies

1. Ask before adding a dependency, and explain why the platform or existing code isn't enough.
2. Check before adding: the latest version (`pnpm view <pkg> version`), a release within about 12 months,
   not deprecated, maintained, a sensible size (bundlephobia for web packages), license MIT, Apache or BSD.
3. Use the current major version and its current docs. If unsure about an API, read the docs or ask; never guess from memory.
   Next.js: App Router only (`src/app/`). Follow the docs bundled with the installed version in
   `apps/web-app/node_modules/next/dist/docs/`, not memory or older blog posts (e.g. `LayoutProps`, `PageProps`,
   `connection()`, `next typegen`).
4. No duplicates: Zod for validation, Lucide for icons, `Intl` for dates and money formatting (no date library
   unless approved), `fetch` for HTTP.
5. Versions are pinned by the lockfile. Upgrades come through Renovate or Dependabot PRs, never inside feature PRs.

## R-PERF – Performance

1. Server Components by default (R-CODE-3).
2. No large libraries for small jobs (e.g. no lodash or moment). Import only what you use.
3. No `useEffect` for data you can fetch on the server or derive during render. No state that duplicates props.
4. `next/image` for images, `next/font` for fonts, dynamic import for heavy, rarely used UI.
5. API: no queries in loops (N+1), select only the columns you need, index what you filter on, paginate every list.
6. Memoize only when a measurement shows a problem, not by default.
7. For UI changes, check the bundle report (`pnpm analyze`, the analyzer built into Next.js, on port 3005)
   and explain any page that grew noticeably.

## R-SQL – Database and queries (from M4)

The schema is clean and readable, every query is fast, and user input can never become SQL.

**No SQL injection**

1. Queries go through Prisma Client, which always sends values as bound parameters.
2. Raw SQL only where Prisma can't express it safely (ADR-002, ADR-005), and only as a tagged template:
   `` db.$queryRaw`… ${value} …` `` or `Prisma.sql`. Never `$queryRawUnsafe` or `$executeRawUnsafe`, never
   build SQL text with `+` or `${}` outside the tagged template. `pnpm lint` rejects the `Unsafe` methods
   (rule added before B1).
3. Names that can't be parameters (a sort column, a sort direction) come from a fixed map in the code,
   e.g. `{ date: "starts_at", price: "min_price" }`, never from the request.
4. Every request body, query string and path parameter is parsed with its shared Zod schema before it
   reaches a query (Q-002). Webhooks are verified before they are parsed (ADR-003).

**Fast queries**

5. Every filter, join and sort has an index that serves it; every foreign key has an index.
6. Lists use keyset (cursor) pagination on an indexed, unique order (Q-004). No `OFFSET`, no unbounded lists.
7. No queries in loops (N+1): load related rows with `include`/`select` in one query, or one `IN (…)` query.
8. Select only the columns you return. No `SELECT *` in raw SQL.
9. A new list or lookup query shows its plan in the PR: `EXPLAIN (ANALYZE, BUFFERS)` on the seeded data,
   using an index scan, not a sequential scan of a large table.
10. Transactions are short and touch only the database. Never call Stripe or another service inside one.
11. App connections set a `statement_timeout` (5 s), so one slow query can't hold a pooled connection.

**Clean schema**

12. Models are singular PascalCase; tables are plural snake_case (`@@map`); columns are snake_case (`@map`).
13. The database enforces the rules, not only the code: `NOT NULL`, foreign keys with an explicit `onDelete`,
    `UNIQUE` for natural keys (slug, ticket code, Stripe event ID, idempotency key), and `CHECK` constraints
    such as `remaining >= 0`, `quantity > 0` and `amount >= 0`.
14. Money is an integer in øre (`Int`) plus a currency (Q-006). Times are `timestamptz`, stored in UTC.
15. Status columns are Postgres enums matching the shared Zod enums.
16. Migrations are small, named after what they do, and backward compatible (ADR-005).

## R-A11Y – Accessibility (WCAG 2.1 AA, part of done)

1. Semantic HTML first. One `h1` per page, headings in order, `button` for actions, `a` for navigation.
2. Full keyboard use and visible focus. No focus traps, except open dialogs, which trap focus and close on Escape.
3. Every field has a label. Errors are linked with `aria-describedby` and summarized on submit.
4. Text contrast ≥ 4.5:1. `action` and `amber` backgrounds always use `primary` text, never white.
5. Color is never the only signal.
6. Live updates use polite live regions, never announced every second.
7. Respect `prefers-reduced-motion`.
8. Mobile first. Check at 360, 768 and 1280 px.
9. Every data view has loading, empty and error states.

## R-TEST – Tests: few, focused, crucial

1. Test behaviour that can lose money, tickets, data or access. Skip everything else unless the issue asks.
2. Write only the tests listed in the slice issue and its brief (`F#-T#`, `B#-T#`). Don't add extra tests "to be safe".
3. Unit tests are for logic, not markup: pricing and fees, stock and holds, idempotency, permissions,
   validation schemas, date and time zone handling, webhook verification.
4. End-to-end tests cover only the critical journeys below. One test per journey: the happy path plus the one
   failure that matters.
5. Don't test: styling, static text, shadcn/ui or library internals, simple pass-through components, getters,
   every prop, snapshots.
6. One clear goal per test. Never mock the thing under test. Use fake timers for countdowns.
7. A bug fix gets one test that reproduces the bug.
8. Accessibility is checked by axe inside the end-to-end journeys, not by a separate test per component.
   Keyboard or focus behaviour that a brief lists as a test (e.g. F4-T6) is still written.
9. Component tests go through the UI with `getByRole` and `getByLabelText`.
10. Tools: Vitest + React Testing Library + jsdom (from M2); Supertest against Postgres (from M4);
    Playwright + axe (with the first journey, M4).
11. `pnpm test`, `pnpm typecheck` and `pnpm lint` all pass.
12. The mock API returns forced errors with `?mockError=1`. Use it to check error states by hand.
13. Every required test's name starts with its ID: `it("F4-T2 releases the hold when time runs out")`.

### Crucial unit and API tests (must exist)

Written in the milestone that builds the code. Backend briefs (`B#`) list them as `B#-T#`.

| Area | Test | From |
| --- | --- | --- |
| Stock | Concurrent holds never sell more than the remaining stock (ADR-002) | M4 |
| Holds | An expired hold releases its stock | M4 |
| Orders | The same `Idempotency-Key` returns the same order, with no second charge (Q-003) | M4 |
| Payments | A webhook with a bad signature is rejected; a duplicate webhook is ignored (ADR-003) | M4 |
| Money | Fee and total are calculated in øre (Q-022); NOK formatting with `formatMoney` | M2 (format), M4 (fees) |
| Auth | Private routes need a session; a role can't reach another role's routes | M5 |
| Validation | Shared Zod schemas reject bad input: one test per schema, not per field | M2 |

### Critical end-to-end journeys (at most 5)

| # | Journey | From |
| --- | --- | --- |
| 1 | Attendee: find an event → choose tickets → pay (Stripe test mode) → ticket in My tickets | M4 |
| 2 | Sold out: the last ticket is taken → a second buyer sees the sold-out message | M4 |
| 3 | Sign in: email magic link → lands on the right page for the role | M5 |
| 4 | Organizer: create and publish an event → it is visible in Explore | M6 |
| 5 | Check-in: a valid ticket is accepted; the same ticket again shows "Already used" (F8) | M6 |

## R-GIT – Git workflow

1. Every change starts as a GitHub issue. A feature is one **parent issue** (`F4 – Checkout`) with **slice issues**
   under it (`F4 – Ticket step and cart`). Each slice has exactly one `area:` label, a `Part of #<parent>` line,
   and the `AC`/`T` IDs it covers. See [how-we-work.md](../workflow/how-we-work.md#parent-and-slice-issues). (Q-019)
2. One slice issue = one branch = one PR. Branch names hold the ID and the issue number: `feat/F4-54-ticket-step`
   (also `fix/`, `chore/`, `docs/`, `spike/`, `hotfix/` + `<issue>-<slug>`). Branch from the latest `main`,
   keep the branch under about 3 days, and rebase before review.
3. Conventional Commits with the issue number: `feat(checkout): add tier selector (#42)`.
4. Fill in the PR template (`.github/pull_request_template.md`): the Traceability section lists every `AC`
   and `T` ID covered, the body says `Part of #<parent>`, and it ends with `Closes #<slice>`. Aim for under about 400 changed lines.
5. Squash merge, then delete the branch. `main` is protected: no direct pushes, CI must pass.
6. Never commit `.env`. Commit messages and PR descriptions contain no AI attribution lines or trailers
   (set in `.claude/settings.json`).
7. Full workflow (issue to production, IDs, review checklist): [how-we-work.md](../workflow/how-we-work.md).

## R-DONE – Definition of done

- [ ] All acceptance criteria in the brief are met (list their IDs in the PR) and match the mockup
- [ ] Only owned files changed (`git diff --stat main`)
- [ ] No gradients, no box shadows, only design tokens
- [ ] Loading, empty and error states
- [ ] Keyboard and screen reader checks done
- [ ] Size limits respected (R-CODE-2, R-CODE-11)
- [ ] No unused code; `pnpm knip` passes (R-CODE-10, R-CODE-14)
- [ ] New dependencies approved and checked (R-DEP)
- [ ] Tests from the brief written; `pnpm test`, `pnpm typecheck`, `pnpm lint` pass
- [ ] Requests for shared changes listed in the PR
- [ ] Docs updated: feature status, a new ADR if a decision was made, README if setup changed
- [ ] Merged, deployed, and the smoke tests passed
