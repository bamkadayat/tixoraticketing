# Tixora Ticketing

**Discover. Book. Experience.**

Tixora is a ticketing platform for small venues and events across Norway. Attendees find and book events
in a few steps, organizers create and manage events from one dashboard, and ticket sales stay correct
even when many people buy at the same time.

> Portfolio project. Payments run in Stripe test mode and no real tickets are sold.

**Live demo:** https://billett.bamtechs.com

<!-- Add 2–3 screenshots here: home, checkout, organizer dashboard -->

## Features

- **Attendees:** search and filter events (grid, list, calendar), 3-step checkout, QR tickets
- **Organizers:** step-by-step event creation, ticket tiers, sales dashboard, door check-in
- **Owner:** operations view of orders, queues, failed jobs and payment events
- **Reliable sales:** no overselling, no double charges, no lost orders (holds, row locking, idempotency, retries)
- **Login:** BankID (test), Google or email link
- **Accessible:** built to WCAG 2.1 AA

## Tech stack

Next.js · React · TypeScript · Tailwind CSS · Node.js · Express · PostgreSQL (Neon) · Prisma ·
Azure Service Bus · Stripe · Signicat BankID · Docker · Azure App Service · GitHub Actions

## Project structure

```
apps/
  web-app/    Next.js frontend
  api-server/ Express API
  worker/     Background jobs
packages/
  shared/     Shared types and validation
  db/         Database schema and client
docs/         Project docs and feature briefs
```

## Getting started

Requirements: Node.js 26 LTS (see `.nvmrc`), pnpm 12, Docker

```bash
git clone https://github.com/<your-username>/tixoraticketing.git
cd tixoraticketing
pnpm install
cp .env.example .env        # fill in the values
docker compose up -d        # local database and queue
pnpm dev                    # web on http://localhost:3004, API on http://localhost:4000
```

Run checks:

```bash
pnpm typecheck
pnpm lint
pnpm format:check
pnpm test
pnpm knip
```

## Demo logins

| Role | Email |
| --- | --- |
| Attendee | attendee@demo.tixora.no |
| Organizer | organizer@demo.tixora.no |
| Owner | owner@demo.tixora.no |

BankID test users are listed in `docs/demo-logins.md`.

## Status

Planning is done and the project is in **M0 – Foundations**. The current milestone, what is done, the status of
each feature and the open decisions are kept in one place: **[docs/STATUS.md](docs/STATUS.md)**.

## Author

Built by Bam, frontend-focused fullstack developer in Oslo.
