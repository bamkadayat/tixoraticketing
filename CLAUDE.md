# CLAUDE.md – Tixora

Tixora is a ticketing platform for small venues across Norway (portfolio project).
**Current milestone: M2 – Foundation UI** (progress: [docs/STATUS.md](docs/STATUS.md)). UI features (M2–M3) are built against a typed mock API that follows the
API contract in `docs/decisions/questions.md` (Q-001–Q-010). No real backend, payments or login in feature tasks.

## Read before every task

1. [docs/product/overview.md](docs/product/overview.md) – what we build, roles, screens, glossary
2. [docs/engineering/rules.md](docs/engineering/rules.md) – rules every task follows (design, ownership, code, accessibility, tests, git, done)
3. Your **one** brief in [docs/features/](docs/features/README.md), e.g. `docs/features/F4-checkout.md`
4. [docs/decisions/questions.md](docs/decisions/questions.md) – follow the "Default for now" for any question that mentions your feature

The docs are the source of truth. If they don't answer something, ask; don't guess.

## Never break these

- Change only the files under **Owns** in your brief. `components/*`, `lib/*`, `packages/shared`,
  `package.json` and config belong to F0. (R-OWN)
- Features never import from other features. Need a shared change? List it in the PR and use a local
  version meanwhile. (R-OWN)
- Features call `@/lib/api` only, never fixtures directly.
- No gradients, no box shadows, no new colors: design tokens only. (R-DESIGN)
- No `any`. Components ≤ 100 lines, files ≤ 150 lines. (R-CODE)
- Money is `{ amount, currency }`, amount in øre (integer). Times stored as UTC, shown in Europe/Oslo.
- WCAG 2.1 AA is part of done: keyboard, labels, contrast, loading/empty/error states. (R-A11Y)
- Do not add pages, or later-milestone tech (Express, Prisma, Stripe, Google OIDC, …), without asking.

## Code quality (details in docs/engineering/rules.md)

- Ask before adding any dependency. Check the latest version with `pnpm view <pkg> version` and its docs;
  never rely on memory for APIs or versions. Feature slices request dependencies in the PR. (R-DEP)
- Next.js: App Router only (`src/app/`). Follow the docs bundled with the installed version in
  `apps/web-app/node_modules/next/dist/docs/`, not memory or older blog posts. (R-DEP-3)
- No deprecated, unmaintained or duplicate packages. Prefer the platform or a few lines of code. (R-DEP-4)
- Write only what the issue needs. No unused code, no "for later" helpers, no commented-out code. (R-CODE-9, R-CODE-10)
- Small and readable beats clever. Functions under ~40 lines, components under 100, files under 150, one job each. (R-CODE-11)
- Comments are `/* … */`, also for one line; never `//` (except formats without block comments, like `schema.prisma`). (R-CODE-15)
- Before finishing: delete anything unused, run `pnpm knip`, and for UI changes check the bundle report
  (`pnpm analyze`, opens on port 3005). (R-CODE-14, R-PERF-7)

## Database (R-DB, from M4)

- Parameterized queries only: Prisma Client or tagged `$queryRaw`. Never `$queryRawUnsafe`, `$executeRawUnsafe`,
  `Prisma.raw` or string-built SQL. Sort columns and directions come from a whitelist map.
- Search, filters, sorting and pagination run in SQL with indexes; keyset pagination, no `OFFSET`, no N+1.
- Every new list or search query shows `EXPLAIN (ANALYZE, BUFFERS)` on the large seed (2,000 events for now) in its PR (under 100 ms).
- Example: `docs/engineering/db-patterns.md`.

## Migrations (R-MIG, from M4)

- Additive only. Renames and type changes by expand and contract; a new `NOT NULL` column in three steps.
- Never write destructive SQL (drop, truncate, unbounded delete or update). Removing data is human-only,
  in a PR labelled `destructive-migration`.
- Create with `prisma migrate dev --create-only` and read the SQL. Never edit a merged migration.
- Never `migrate reset`, `db push`, `--accept-data-loss` or `--force-reset` on a shared database.

## Where things live

- Frontend: `apps/web-app/src/` – `app/` (thin routes), `features/<name>/`, `components/`, `lib/`
- Shared types and Zod schemas: `packages/shared` (`@tixora/shared`)
- Later milestones: `apps/api-server`, `apps/worker`, `packages/db`

## Commands

`pnpm typecheck` · `pnpm lint` · `pnpm format:check` · `pnpm test` · `pnpm knip` – all must pass before a PR.
`pnpm dev` (web on port 3004) arrives with the web app in F0. Node 26 LTS (`.nvmrc`), pnpm 12.

## Git

A feature is a parent issue with slice issues. One slice = one branch = one PR: `feat/F4-54-ticket-step`
(54 = slice issue). Commits: `feat(checkout): add tier selector (#54)`. Test names start with their ID:
`it("F4-T2 …")`. Fill in `.github/pull_request_template.md`: the slice's criteria IDs, `Part of #<parent>`,
`Closes #54`. Squash merge. Never commit `.env`. Commit messages and PR descriptions contain no AI
attribution lines or trailers. (R-GIT)

## Agents

Each slice issue has one `area:` label, and only the matching agent builds it: `area:web` → web-agent,
`area:api`/`area:worker`/`area:db` → api-agent, `area:shared` → foundation-agent, `area:infra`/`area:docs` → human.
See `docs/workflow/agents.md`.
