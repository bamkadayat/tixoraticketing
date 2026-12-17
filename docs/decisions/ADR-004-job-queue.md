# ADR-004: Azure Service Bus for background jobs, fed by a transactional outbox

Status: Accepted (2026-12-14), amended 2026-12-17 by Q-044 (Postgres queue first)
Date: 2026-12-14

## Context

After a payment is confirmed, Tixora issues tickets and sends emails. These must happen exactly once in effect,
even if a process crashes between saving the order and starting the job. Failed jobs must be retried and, if
they keep failing, be visible to the owner (F9 Operations).

## Decision

- **Outbox:** every state change that needs follow-up work writes an outbox row in the **same transaction**
  (e.g. order `confirmed` + outbox row `issue-tickets`).
- **Publisher:** the worker reads unpublished outbox rows and publishes them to **Azure Service Bus**.
- **Jobs are idempotent:** issuing tickets twice for one order is a no-op.
- **Retries:** Service Bus retries with backoff; after the last attempt the message goes to the dead-letter
  queue and shows as a failed job in Operations (F9), where the owner can retry it.
- Chosen for experience with Azure, which matters to the employers this portfolio targets.

## Alternatives considered

- **Postgres queue (`SELECT … FOR UPDATE SKIP LOCKED`):** simpler, cheaper, no extra service. This is the
  **fallback** and the first thing cut if time runs short (plan: cut order).
- **Publish directly from the API after commit:** a crash between commit and publish loses the job.

## Consequences

- No lost jobs: the outbox row and the state change commit together.
- One more Azure service to configure, pay for (Basic tier) and run locally (Service Bus emulator in Docker
  Compose; check its current requirements before M4).
- Every message carries the order's correlation ID, so Operations can trace an order through to its jobs.
