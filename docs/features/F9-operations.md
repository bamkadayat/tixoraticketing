# F9 – Operations (owner)

| | |
| --- | --- |
| **Agent** | web-agent (slice issues labelled `area:web`) |
| **Branch** | `feat/F9-<issue>-<slug>`, one per slice |
| **Route** | `/owner/operations` |
| **Mockup** | [12](../product/mockups/owner/12-operations.png) |
| **Mockup questions** | Q-028 in [questions.md](../decisions/questions.md); Q-029 for states without a mockup |
| **Role** | owner |
| **Depends on** | F0 |

## Goal

The owner sees how the hidden backend behaves and fixes failures. This page makes the reliability
work visible to reviewers.

## Owns

- `apps/web-app/src/features/operations/**`
- `apps/web-app/src/app/owner/operations/**`

## Uses (from F0)

- API: `getQueueStats`, `listFailedJobs`, `retryFailedJob`, `listWebhookEvents`, `listRecentOrders`
  (types: see Q-017)

## What to build

1. **Status now** tiles: awaiting payment, confirmed today, expired holds, jobs queued, retrying, failed.
2. **Tabs:**
   - **Failed jobs:** type, order, error, attempts, time, Retry
   - **Payment events:** type, order, received, signature valid, duplicate
   - **Orders:** recent orders with status
3. **Auto refresh** every 10 s, with a "last updated" time and a Pause button.

## Acceptance criteria

- **F9-AC1** Tabs follow the ARIA tabs pattern. The selected tab is in the URL (`?tab=webhooks`).
- **F9-AC2** Retry shows pending, then a toast, and the row updates.
- **F9-AC3** Long errors are cut short with a "Show more" disclosure button.
- **F9-AC4** Yes/no values are text. The failed tile is highlighted with a border and text, not color alone.
- **F9-AC5** Refresh pauses when the browser tab is hidden and when the user presses Pause.

## Tests

- ~~**F9-T1** Tabs with arrow keys (AC1)~~ Removed (R-TEST-5)
- **F9-T2** Retry flow (AC2)
- **F9-T3** Pause stops refresh, with fake timers (AC5)
- ~~**F9-T4** Empty failed-jobs state~~ Removed (R-TEST-5)

## Out of scope

AI failure explainer (M7), organizer management screens, alert settings.
