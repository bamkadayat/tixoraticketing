# Agents

> **Which AI agent does which work, and how to start one.** The agent definitions live in
> `.claude/agents/`, the only folder Claude Code loads them from. This page explains them for humans.

## The agents

Every slice issue has exactly one `area:` label. The label decides the agent (Q-019, Q-020).

| Agent | Builds slices labelled | Owns | Never touches |
| --- | --- | --- | --- |
| [web-agent](../../.claude/agents/web-agent.md) | `area:web` | The **Owns** folders in the brief, inside `apps/web-app` | `components/`, `lib/`, `packages/shared`, config, backend |
| [api-agent](../../.claude/agents/api-agent.md) | `area:api`, `area:worker`, `area:db` | `apps/api-server`, `apps/worker`, `packages/db` | `apps/web-app`, `packages/shared` |
| [foundation-agent](../../.claude/agents/foundation-agent.md) | `area:shared` | `packages/shared`, `components/`, `lib/`, route stubs and layouts, config, `scripts/`, `ci.yml` | `features/*`, backend, deploy workflows, cloud settings |
| [review-agent](../../.claude/agents/review-agent.md) | – (reviews any PR) | Nothing. Posts one review comment | Any project file |
| **You** | `area:infra`, `area:docs` | Azure, secrets, deploy workflows, docs | – |

**How routing is enforced:**

1. **The issue:** each slice has exactly one `area:` label. Parent issues have none, so no agent builds them.
2. **The brief:** every brief has an **Agent** line naming the agent for its slices.
3. **The agent:** each agent reads the issue's labels first and stops if the label isn't its own, saying which
   agent should take it. It also stops if the brief's **Agent** line names someone else.
4. **The review:** the review-agent checks that the changed files match the slice's area label.

**Contract changes** (shared types, schemas, error codes, API methods) follow one path: a web or API agent
writes "Contract change needed" or a shared-change request in its PR → you decide it as a `Q-###` →
you create an `area:shared` slice → the foundation-agent builds it.

## How to start an agent

From the slice's worktree (see [how-we-work.md](how-we-work.md#from-issue-to-production)), start `claude` and
name the agent and the issue:

```text
Use the web-agent to build issue #54.
```

```text
Use the review-agent to review PR #57.
```

Always name the agent. If you don't, Claude picks one by matching your words against each agent's description.
If you name the wrong one, it checks the label and refuses.

## What each agent does in every run

1. Checks the issue is open, has its own area label, and has a `Part of #<parent>` line.
2. Reads `CLAUDE.md`, the docs it needs, the parent issue and the brief.
3. Writes a short plan mapped to the slice's `AC` IDs and **waits for your approval**.
4. Builds in small commits on `feat/<ID>-<issue>-<slug>`, pushes to a draft PR.
5. Runs tests, typecheck and lint; fills in the PR template; marks the PR ready when CI passes.
6. **Stops** and tells you the PR number. It never merges and never starts the next slice by itself.

The review-agent checks out the PR in its own worktree (`../tixora-review-<n>`), posts one comment that starts
with `Verdict: Changes needed` or `Verdict: Ready for the human to merge`, and removes the worktree. It never
approves or requests changes through GitHub, because the agents push as you and GitHub doesn't allow either
on your own PR. You merge.

## Still to set up

These come later in M0–M1. Until then the agents skip or work around them:

| Missing | Created in | Until then |
| --- | --- | --- |
| Labels `area:web`, `area:api`, `area:worker`, `area:db`, `area:shared`, `area:infra`, `area:docs` | M1 (GitHub setup) | Agents can't check routing. Create the labels first. |
| `scripts/check-architecture.sh` | M1 | Agents skip it ("if it exists") |
| `B#` backend briefs and ADRs in `docs/decisions/` | M0 | The api-agent has nothing to build yet |
| `.env.example` | M1 | – |
| Playwright for screenshots | M8 (or earlier) | The web-agent lists the screens for you to capture |
