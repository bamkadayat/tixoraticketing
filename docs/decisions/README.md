# Decisions

> **Why things are the way they are.** Two kinds of records live here.

| Kind | Use for | Where |
| --- | --- | --- |
| **Question** (`Q-###`) | A requirement that is unclear or conflicting, or a contract choice. Short: one table row. | [questions.md](questions.md) |
| **ADR** (`ADR-###`) | A bigger architecture choice with trade-offs (database, queue, payment flow). About one page. | `ADR-###-short-title.md` in this folder |

Both are numbered in order and never deleted or renumbered. A changed decision gets a new record that
marks the old one as superseded.

## ADR template

```markdown
# ADR-004: Azure Service Bus for background jobs

Status: Proposed | Accepted | Superseded by ADR-###
Date: 2026-12-14

## Context
What problem we face and what limits us (budget, time, skills).

## Decision
What we chose, in one or two sentences.

## Alternatives considered
The other options and why we didn't pick them.

## Consequences
What gets easier, what gets harder, and what we must now do.
```

## ADRs

Drafted in M0. **Proposed** means not yet accepted: change the status to Accepted (or edit the ADR) after review.

| ADR | Decision | Status |
| --- | --- | --- |
| [ADR-001](ADR-001-monorepo.md) | pnpm monorepo: three apps, two shared packages | Accepted |
| [ADR-002](ADR-002-stock-and-holds.md) | Stock with one atomic update; holds as rows with an expiry | Proposed |
| [ADR-003](ADR-003-async-payment.md) | Asynchronous payment through Stripe Checkout and verified webhooks | Proposed |
| [ADR-004](ADR-004-job-queue.md) | Azure Service Bus fed by an outbox; Postgres queue as fallback | Proposed |
| [ADR-005](ADR-005-database.md) | Neon PostgreSQL with Prisma | Accepted |
| [ADR-006](ADR-006-hosting.md) | Azure App Service B1 for all three apps; no staging slot | Proposed |
| [ADR-007](ADR-007-login-and-roles.md) | Login methods separate from roles; national ID never stored | Proposed |
| [ADR-008](ADR-008-flat-design-system.md) | Flat design system with fixed tokens | Proposed |
