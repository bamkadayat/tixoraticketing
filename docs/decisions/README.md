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

## Consequences
What gets easier, what gets harder, and what we must now do.
```

## ADRs to write in M0

ADR-001 monorepo layout · ADR-002 stock with atomic updates and holds · ADR-003 asynchronous payment through
Stripe Checkout and webhooks · ADR-004 Service Bus (Postgres queue as fallback) · ADR-005 Neon with Prisma ·
ADR-006 Azure App Service B1, no staging slot · ADR-007 login methods separate from roles ·
ADR-008 flat design system.
