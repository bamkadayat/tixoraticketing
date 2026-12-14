# How we work

> **How work moves from idea to production:** milestones, IDs, and the steps from issue to merged PR.
> The full plan (CI/CD, labels, releases) is the
> [development plan](https://claude.ai/artifact/WCmB18YmSs4cSsUiv98pFT), a Claude doc outside the repo.
> How agents fit in: [agents.md](agents.md).

## Milestones

Nine milestones, each ending with a release tag. Each is a GitHub milestone with the same name.
Which one is current, and what is done: [../STATUS.md](../STATUS.md).

| Milestone | Goal | Tag |
| --- | --- | --- |
| **M0 – Foundations** | Contract decisions (Q-001–Q-010), ADRs, briefs aligned with mockups | – |
| M1 – Walking skeleton | Monorepo, CI/CD, Azure, Neon; a health page web → API → database, live | `v0.1.0` |
| M2 – Foundation UI | F0: tokens, layouts, shared components, typed mock API | `v0.2.0` |
| M3 – Purchase journey UI | F1–F5 against the mock | `v0.3.0` |
| M4 – Real purchase path | Holds, idempotent orders, Stripe, webhooks, outbox, worker; load test | `v0.4.0` |
| M5 – Authentication | F10 + backend: email links, then Google, then BankID | `v0.5.0` |
| M6 – Organizer and owner | F6–F9 on the real API, live updates (SSE) | `v0.6.0` |
| M7 – AI features | Smart search and event assistant, with evaluation sets | `v0.7.0` |
| M8 – Hardening and launch | Accessibility audit, security review, monitoring, demo | `v1.0.0` |

Backend briefs (`B1`, `B2`, …) for M4 are written in M0. When a milestone's status changes, update this table.

## IDs (traceability)

Every piece of work has an ID, and every artifact points back to it.

| ID | Meaning | Lives in |
| --- | --- | --- |
| `M0`–`M8` | Milestone | the table above, GitHub milestones, release tags |
| `F0`–`F10` | Frontend feature | [../features/](../features/README.md) |
| `B1`, `B2`, … | Backend work package | [../features/](../features/README.md) (written in M0) |
| `F4-AC3` | Acceptance criterion 3 of F4 | the brief |
| `F4-T2` | Required test 2 of F4; the test's name in code starts with it | the brief and the test file |
| `R-CODE`, `R-OWN`, … | Rule sections | [../engineering/rules.md](../engineering/rules.md) |
| `Q-001`, … | Question or decision | [../decisions/questions.md](../decisions/questions.md) |
| `ADR-001`, … | Architecture decision record | [../decisions/](../decisions/README.md) |
| `#42` | GitHub issue | GitHub; branches and commits carry it |

Example in a slice PR: "Covers F4-AC3, AC6, AC7 and F4-T3–T5, T7. Follows Q-015 (default). Part of #40. Closes #56."

## Parent and slice issues

A whole feature is too big for one small PR, so every brief becomes one **parent issue** with several
**slice issues** under it (Q-019).

| | Parent issue | Slice issue |
| --- | --- | --- |
| Title | `F4 – Checkout` | `F4 – Ticket step and cart` |
| Body | Links the brief; a checklist of every `AC` | `Part of #40`; the `AC` and `T` IDs this slice covers |
| Labels | `type:feature`, milestone | `type:feature`, milestone, **exactly one** `area:` label |
| Built by | nobody: it only tracks | the agent that matches the area label |
| Closes when | every `AC` is covered by a merged slice | its PR merges (`Closes #54`) |

Example for F4 (parent #40):

```
#40  F4 – Checkout                          parent, tracks F4-AC1–AC7
 ├─ #54  F4 – Ticket step, cart and hold     area:web   → web-agent      F4-AC1, AC2, AC4 · T1, T2
 ├─ #55  F4 – Details and payment step       area:web   → web-agent      F4-AC3, AC5, AC6 · T3, T4, T6
 ├─ #56  F4 – Pending payment, confirmation  area:web   → web-agent      F4-AC7 · T5, T7
 └─ #61  B2 – Holds and stock (separate parent, M4)    area:api → api-agent
```

Rules for slicing:
- Each slice fits in one PR of under about 400 changed lines.
- Each slice covers whole criteria. Every `AC` of the brief belongs to exactly one slice.
- Web and backend work are never in the same slice. Backend work has its own `B#` brief and parent.
- Use GitHub sub-issues if you like, but the `Part of #<parent>` line is required: the agents read it.

### Which agent builds a slice

| Area label | Agent |
| --- | --- |
| `area:web` | web-agent |
| `area:api`, `area:worker`, `area:db` | api-agent |
| `area:shared` | foundation-agent (F0, `packages/shared`, `components/`, `lib/`, config) |
| `area:infra`, `area:docs` | the human |

Each agent checks the label first and refuses an issue that isn't its own. Details: [agents.md](agents.md).

## From issue to production

The example is the slice #54 of F4 (parent #40). Git details are in [R-GIT](../engineering/rules.md#r-git--git-workflow).

1. **Brief ready.** The brief has numbered criteria and tests, an **Agent** line, and no open question blocks it.
2. **Issues.** Create the parent and its slices as described above.
3. **Worktree and branch.** One worktree per slice:
   ```bash
   git checkout main && git pull
   git worktree add ../tixora-54 -b feat/F4-54-ticket-step
   cd ../tixora-54 && pnpm install
   ```
4. **Start the agent** (see [agents.md](agents.md#how-to-start-an-agent)). It checks the label, reads the docs,
   writes a short plan mapped to each `AC`, and waits for your approval.
5. **Build.** Small commits (`feat(checkout): add tier selector (#54)`), a draft PR early so CI runs.
6. **Test.** Every required test, named with its ID. `pnpm test`, `pnpm typecheck`, `pnpm lint` pass.
7. **Ready for review.** PR template filled in: Traceability, `Part of #40`, `Closes #54`, screenshots at 360 and 1280 px, shared-change requests.
8. **Review.** Run the review-agent, then check its findings with the checklist below.
9. **Merge and deploy.** Squash merge. CI/CD deploys `main` and runs smoke tests.
10. **Close the loop.** Tick the slice's criteria on the parent issue, then see [Keeping docs current](#keeping-docs-current).
    Remove the worktree: `git worktree remove ../tixora-54`.

**Order of features:** F0 first, and merged. Then two or three slices in parallel, one agent and one worktree each.
Collect every "Requests for shared changes" into one small `chore/shared-updates` PR, merge it, then let
features switch to the shared versions.

## Review checklist

- [ ] The diff matches the slice's area label and the folders under **Owns** in the brief (`git diff --stat main`)
- [ ] The PR lists the `AC` and `T` IDs it covers, and every criterion is covered or explained
- [ ] It matches the mockup, with only design tokens and no gradients or shadows
- [ ] No component over 100 lines, no file over 150 lines
- [ ] No unused code, no unapproved dependency, no obvious performance problem (R-CODE-9–14, R-DEP, R-PERF)
- [ ] Works with keyboard only and at 360 px width
- [ ] Tests run locally before merging

## Keeping docs current

After every merge, in the same or the next PR:

- Update [../STATUS.md](../STATUS.md): the feature's status (Merged only when the parent issue closes), the
  milestone checklist, and one line in the log.
- A question was answered → write the decision in [../decisions/questions.md](../decisions/questions.md), fix the brief,
  and remove it from the feature's open questions in STATUS.md.
- A bigger decision was made → add an ADR in [../decisions/](../decisions/README.md).
- A milestone started or finished → update its status in [../STATUS.md](../STATUS.md).
- Never change or reuse an existing ID. Add new criteria at the end of the list. A dropped test stays in the
  list, struck through and marked "Removed" with the reason.
