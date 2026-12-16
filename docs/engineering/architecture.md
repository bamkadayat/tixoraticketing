# Architecture

> **How the system is put together:** stack, repository layout, and how the UI works against the mock API.
> The rules every change must follow are in [rules.md](rules.md). The API contract is in
> [../decisions/questions.md](../decisions/questions.md) (Q-001–Q-010).

## Tech stack

**UI (M2–M3):** Next.js (App Router, latest stable), React, TypeScript strict, Tailwind CSS, shadcn/ui,
Lucide icons, Zod (in `packages/shared`), Vitest + React Testing Library, pnpm workspaces (no Turborepo for now, ADR-001).

**From M1 (infrastructure, not feature work):** GitHub Actions, Docker, Azure App Service, Neon PostgreSQL.

**Later milestones (never added in a UI feature task):** Express API, background worker, Prisma,
Azure Service Bus, Stripe Checkout (test mode), Google OIDC, email magic links,
Azure OpenAI, Playwright + axe, k6.

## Repository layout

```
apps/
  web-app/                  Next.js frontend
    src/
      app/                  routes only: thin page.tsx, layout.tsx, loading.tsx, error.tsx
        sign-in/            F10
        (hero)/             navbar over a full-width hero: F1 page.tsx, events/[slug]/ (F3)
        (attendee)/         public + attendee layout: events/ (F2), tickets/ (F5)
        (checkout)/         slim header, no navbar or footer: events/[slug]/checkout/ (F4, Q-042)
        organizer/          organizer layout: F6 page.tsx, events/ (F7), check-in/ (F8)
        owner/operations/   F9 (owner layout with sidebar)
      features/             one folder per feature, owned by one agent
        sign-in/ home/ explore/ event-details/ checkout/ my-tickets/
        organizer-dashboard/ event-editor/ check-in/ operations/
      components/
        ui/                 shadcn primitives (F0 only)
        layout/             pill navs, owner sidebar, footer, OrganizerContainer (F0 only)
        common/             TicketCard, Perforation, StatusTag, DateBox, AccentHeading, QrCode,
                            EmptyState, ErrorState, LoadingGrid, QuantityStepper, StepList, VerifiedBadge (F0 only)
      lib/
        api/                TicketingApi interface + mock (F0 only)
        format/             money, date and status label helpers (F0 only)
  api-server/               Express API (from M1)
  worker/                   background jobs (from M4)
packages/
  shared/src/types, schemas Domain types and Zod schemas (F0 only)
  db/                       Prisma schema and client (from M1)
docs/                       project memory (start at docs/README.md)
.claude/agents/             agent definitions for Claude Code
```

Inside a feature folder: `components/` (one component per file), `hooks/`, `utils/`, `index.ts`,
and tests next to the code they test.

## UI against the mock API (M2–M3)

- The frontend talks to a typed mock API in `apps/web-app/src/lib/api`. No real backend, database,
  payments or login.
- Features call `@/lib/api` only, never the fixtures directly. Later the mock is swapped for a real
  HTTP client in that one place.
- The mock follows the API contract (Q-001–Q-010), so swapping it for the real API changes no feature code.
- Mock data looks real: venues in Oslo, Bergen, Trondheim, Stavanger and Tromsø, NOK prices,
  Norwegian names.
- A dev-only role switcher replaces login.
- Things marked "M7" (AI) appear as disabled UI or static examples only.
