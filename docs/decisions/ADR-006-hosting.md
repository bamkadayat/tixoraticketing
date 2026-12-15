# ADR-006: Azure App Service B1 for web, API and worker; no staging slot

Status: Accepted (2026-12-14)
Date: 2026-12-14

## Context

The demo must be live from week 1 (M1) at `billett.bamtechs.com`, deploy automatically from `main`, and stay
within about 150 kr a month. Three apps need hosting: web, API and worker.

## Decision

- **One Azure App Service plan, Linux B1**, running three apps as Docker containers (web, API, worker), in
  **Germany West Central** (Frankfurt, next to Neon; the trial subscription was refused in Norway East).
- **Domains:** web at `billett.bamtechs.com`, API at `api.billett.bamtechs.com` (DNS at Cloudflare, "DNS only").
- Images are built in GitHub Actions, tagged with the commit SHA and pushed to GitHub Container Registry.
- GitHub logs in to Azure with **OpenID Connect**, so no long-lived Azure secrets are stored in GitHub.
- Secrets live in **Azure Key Vault** and GitHub environment secrets, never in the repository.
- **No staging environment:** deployment slots need a more expensive tier (check current pricing). Safety comes
  from CI gates, smoke tests after deploy, backward-compatible migrations (ADR-005) and automatic rollback to
  the previous image tag.
- The worker app has **Always On** turned on so it keeps processing jobs. App Service checks that every
  container answers HTTP on its port at startup, so the worker also serves a small `/health` endpoint;
  without it App Service would restart the worker again and again.

## Alternatives considered

- **Azure Container Apps:** can scale to zero, but cold starts hurt a demo and pricing is harder to predict.
- **Vercel for the web app:** best Next.js support, but splits hosting across two providers and weakens the
  Azure story.
- **A higher tier with slots:** safer deploys, but over budget.

## Consequences

- Predictable cost, one place to look for all three apps.
- About **1.75 GB of memory is shared** by web, API and worker. Watch memory use from M1; if it is too tight,
  move the worker or upgrade the plan.
- No place to test a release before production, so CI and smoke tests must be trustworthy.
