# ADR-001: pnpm monorepo with three apps and two shared packages

Status: Accepted (2026-12-14)
Date: 2026-12-14

## Context

Tixora has a web app, an API and a background worker. All three use the same domain types, Zod schemas
and error codes (the API contract, Q-001–Q-010). Several AI agents work in parallel, so ownership of
folders must be clear and a contract change must reach every app in one PR.

## Decision

One repository with **pnpm workspaces** (no Turborepo for now):

- `apps/web-app` (Next.js), `apps/api-server` (Express), `apps/worker` (background jobs)
- `packages/shared` (`@tixora/shared`: types, Zod schemas, error codes), `packages/db` (Prisma schema and client)

Apps never import from each other. Everything they share goes through `packages/shared` or `packages/db`.

Root scripts use pnpm directly: `pnpm -r <script>` runs a script in every package in dependency order, and
`pnpm --filter <app> <script>` runs one app.

## Alternatives considered

- **Separate repositories:** clean boundaries, but every contract change needs coordinated releases across repos.
- **Next.js only (API routes, no Express or worker):** fewer moving parts, but long-running jobs, webhooks and
  retries fit badly in request handlers, and the separate API is part of what the portfolio shows.
- **pnpm workspaces + Turborepo:** caches unchanged work, but with three apps and two packages CI takes a few
  minutes anyway, and caching in CI needs extra setup. **Revisit when CI takes over about 5 minutes:** adding
  Turborepo then is a `turbo.json` and new root scripts, with no app code changes.

## Consequences

- A contract change is one PR that updates the types and every caller together.
- Folder ownership maps directly to agents (R-OWN, `docs/workflow/agents.md`).
- One tool fewer to install, configure and keep current (R-DEP-4). CI runs every check on every PR until Turborepo is added.
- One lockfile for all apps: an upgrade can affect several apps at once, so upgrades come through
  Renovate or Dependabot PRs only (R-DEP-5).
