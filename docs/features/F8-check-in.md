# F8 – Check-in

| | |
| --- | --- |
| **Agent** | web-agent (slice issues labelled `area:web`) |
| **Branch** | `feat/F8-<issue>-<slug>`, one per slice |
| **Route** | `/organizer/check-in` |
| **Mockup** | [11](../product/mockups/organizer/11-check-in-mobile.png) |
| **Mockup questions** | Q-025, Q-028 in [questions.md](../decisions/questions.md); Q-029 for states without a mockup |
| **Role** | organizer (door staff) |
| **Depends on** | F0 |

## Goal

Door staff check tickets fast on a phone, and each ticket works only once.

## Owns

- `apps/web-app/src/features/check-in/**`
- `apps/web-app/src/app/organizer/check-in/**`

## Uses (from F0)

- API: `listOrganizerEvents`, `checkInTicket` (result type: see Q-017), `getCheckInSummary` (Q-032)

## What to build

As door staff:

1. I pick the event I'm checking in for.
2. I type or paste a ticket code and press Check in.
3. I get a big result: **Valid**, **Already used** (with the time), **Not valid**, or **Wrong event**.
4. I see checked-in / total with a progress bar, and the last 5 check-ins.

## Acceptance criteria

- **F8-AC1** The input keeps focus after each check-in. Enter submits. The same code is ignored while pending.
- **F8-AC2** The result uses icon + text + color and is announced in `role="status"` (assertive only for Not valid).
- **F8-AC3** Touch targets are at least 44 px. Works one-handed at 360 px. Dark header, flat colors.
- **F8-AC4** The last selected event is remembered in `localStorage` (wrapped in try/catch).

## Tests

- **F8-T1** Valid, already used and not valid codes (AC2)
- **F8-T2** Focus returns to the input (AC1)
- ~~**F8-T3** Enter submits (AC1)~~ Removed (R-TEST-5)
- ~~**F8-T4** The counter updates (happy path)~~ Removed (R-TEST-5)

## Out of scope

Camera QR scanning (needs a dependency: request it), offline mode.
