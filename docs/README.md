# Docs – start here

This folder is the project's memory. Humans and AI agents read the same files, so keep them short,
current and true. If the code and the docs disagree, fix one of them in the same PR.

## Map

**Where are we?** See [STATUS.md](STATUS.md): current milestone, what is done, feature status, open decisions.

| Folder | Answers | Files |
| --- | --- | --- |
| [product/](product/overview.md) | **What** are we building, and for whom? | [overview.md](product/overview.md) · [mockups/](product/mockups/) |
| [engineering/](engineering/architecture.md) | **How** must the code look? | [architecture.md](engineering/architecture.md) · [rules.md](engineering/rules.md) · [deploy.md](engineering/deploy.md) |
| [features/](features/README.md) | **What** do we build next, and when is it done? | [README.md](features/README.md) (index) · one brief per feature |
| [decisions/](decisions/README.md) | **Why** is it this way? What is still open? | [questions.md](decisions/questions.md) · ADRs |
| [workflow/](workflow/how-we-work.md) | **How** do we work, and which agent does what? | [how-we-work.md](workflow/how-we-work.md) · [agents.md](workflow/agents.md) |

## What to read

| You are… | Read, in this order |
| --- | --- |
| **New to the project** | product/overview → engineering/architecture → workflow/how-we-work |
| **An agent building a feature** | product/overview → engineering/rules → your one brief in features/ → decisions/questions (search your feature ID) |
| **An agent building backend work** | the above + engineering/architecture + the ADRs your brief names |
| **Reviewing a PR** | the brief → workflow/how-we-work (review checklist) → engineering/rules |
| **Planning the next step** | STATUS.md → decisions/questions (open items) → workflow/how-we-work (milestones) |

## Ground rules for these docs

- **One purpose per file.** Each file starts with a one-line box that says what it is for (briefs instead share one layout).
- **One fact, one place.** Other files link to it instead of repeating it.
- **IDs never change.** See [the ID table](workflow/how-we-work.md#ids-traceability).
- **Mockup files** are named `NN-screen.png` and grouped by role, so briefs can link to them.
- Agent definitions are in `.claude/agents/` (Claude Code loads them only from there); [workflow/agents.md](workflow/agents.md) explains them.
