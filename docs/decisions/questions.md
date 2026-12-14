# Questions and decisions

> **Every question and decision about the requirements and the API contract.** Search for your feature ID before you start.

Every question about the requirements gets one `Q-###` ID, here, in one list. IDs are never reused or renumbered.

- **Decided:** follow the decision. If it changed a brief or rule, that file is already updated.
- **Proposed:** a decision is suggested but not yet accepted. Follow it for now.
- **Open:** not decided. Follow the "Default for now" and mention the ID in your PR.

Q-001 to Q-010 are the API contract decisions from the development plan

## API contract (Q-001 – Q-010)

| ID | Question | Status | Decision |
| --- | --- | --- | --- |
| Q-001 | How does payment confirm an order? | Decided | Asynchronously. `createOrder` returns `pending_payment` and a checkout URL; the order becomes `confirmed` only when the Stripe webhook arrives. The mock waits 2–4 seconds before confirming, and the UI polls `getOrder`. |
| Q-002 | What does an error look like? | Decided | One shared shape `{ code, message, details? }`, typed with Zod. Codes: `VALIDATION_FAILED`, `NOT_AUTHENTICATED`, `FORBIDDEN`, `NOT_FOUND`, `SOLD_OUT`, `HOLD_EXPIRED`, `RATE_LIMITED`, `CONFLICT`. |
| Q-003 | Which calls need an idempotency key? | Decided | Every write call (holds, orders, event saves, check-ins, retries), sent as the `Idempotency-Key` header and stored with a unique constraint. |
| Q-004 | How do lists paginate? | Decided | Cursor-based: `?limit=20&cursor=…`, responses return `{ items, nextCursor }`. |
| Q-005 | How are filters passed? | Proposed | Query parameters matching a shared Zod schema: `q`, `category`, `city`, `from`, `to`, `maxPrice`, `stepFree`, `hearingLoop`, `quiet`, `sort`. (`hearingLoop` and `quiet` are a pending suggestion in the plan.) |
| Q-006 | How are money and time sent? | Decided | Money as `{ amount, currency }`, amount an integer in minor units (`{ amount: 39500, currency: "NOK" }`). Time as UTC ISO strings plus the event's `timeZone`. |
| Q-007 | How is stock protected? | Decided | One atomic statement per tier and date: `UPDATE … SET remaining = remaining - n WHERE remaining >= n`. Holds expire after 30 minutes and are released by a job and lazily on read. |
| Q-008 | API versioning? | Decided | All routes under `/api/v1`. |
| Q-009 | How do holds and Stripe Checkout sessions line up? | Proposed | A Checkout session must live at least 30 minutes, so creating it extends the hold to the session's expiry. A payment that arrives after its hold expired takes the tickets again if stock allows; otherwise it is refunded automatically. Must be decided before M4. |
| Q-010 | Who owns an order before accounts exist (M4)? Checkout is listed for `attendee`, but F4 prefills details only "for signed-in attendees". | Proposed | Guests can check out. An order belongs to the buyer's email address and is linked to an account when that email signs in (M5). Must be decided before M4. |

## Requirements and briefs (Q-011 onwards)

| ID | Question | Where | Status | Decision, or default for now |
| --- | --- | --- | --- | --- |
| Q-011 | The money helper had two names: `formatNok()` and `formatMoney(ore, currency)`. | R-CODE-6, F0 task 7 | Decided | Follows Q-006: `formatMoney(money)` takes a `Money` object. Rules and F0 updated. |
| Q-012 | Home hero accent word: `sky` in the brief, but the rules say `amber` on dark. | F1, R-DESIGN-3 | Decided | `amber`. Mockup 01 shows "happening in Norway" in amber. F1 updated. |
| Q-013 | Explore lists hearing loop and quiet filters, but the URL list only had `stepFree`. | F2-AC1 | Proposed | Use the Q-005 list. F2 updated. |
| Q-014 | Some briefs used API methods or components missing from their **Uses** list. | F1, F3, F4, F6 | Decided | Allowed. The briefs now list them. |
| Q-015 | Checkout: "Escape or Close … releases the hold after confirm". A confirmation dialog, or after the order is confirmed? | F4-AC5 | Open | Ask "Leave checkout? Your tickets will be released." then release the hold. |
| Q-016 | Event editor venue step asks for "area", but `Venue` has no `area` field. | F7, F0 types | Open | Treat "area" as `city`. |
| Q-017 | Types named without fields: `OrganizerStats`, `QueueStats`, `FailedJob`, `WebhookEvent`, and the `checkInTicket` result. | F0 task 5, F6, F8, F9 | Open | F0 defines them from what F6, F8 and F9 display. |
| Q-018 | Public event links: id or slug? The route is `/events/[eventId]`; F7 shows a slug URL. | F3, F7, F0 task 6 | Open | Links use the slug; the page accepts both. |
| Q-019 | One issue per feature, or a parent issue with slice issues? The agents work in slices of under 400 lines; the docs assumed one issue per feature. | R-GIT, how-we-work, agents | Decided | Parent issue per brief, slice issues under it, each with one `area:` label and `Part of #<parent>`. |
| Q-020 | Who builds F0, contract changes and `chore/shared-updates`? The web and API agents may not edit `packages/shared`. | agents, F0 | Decided | A `foundation-agent` for `area:shared` slices. Contract changes need a decided `Q-###` first. |

Old IDs `Q1`–`Q9` from earlier drafts map to Q-011–Q-018, except `Q9`, which became Q-010.
