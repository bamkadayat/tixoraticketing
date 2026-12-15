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
| Q-009 | How do holds and Stripe Checkout sessions line up? | Decided | Accepted with ADR-003. A Checkout session lives at least 30 minutes, so creating it extends the hold to the session's expiry. A payment after the hold expired takes the tickets again if stock allows; otherwise it is refunded automatically. An abandoned session (`checkout.session.expired`) expires the order and releases the hold. |
| Q-010 | Who owns an order before accounts exist (M4)? Checkout is listed for `attendee`, but F4 prefills details only "for signed-in attendees". | Decided | Accepted with ADR-007. Guests can check out. An order belongs to the buyer's email address and is linked to an account when that email signs in (M5). |

## Requirements and briefs (Q-011 onwards)

| ID | Question | Where | Status | Decision, or default for now |
| --- | --- | --- | --- | --- |
| Q-011 | The money helper had two names: `formatNok()` and `formatMoney(ore, currency)`. | R-CODE-6, F0 task 7 | Decided | Follows Q-006: `formatMoney(money)` takes a `Money` object. Rules and F0 updated. |
| Q-012 | Home hero accent word: `sky` in the brief, but the rules say `amber` on dark. | F1, R-DESIGN-3 | Decided | `amber`. Mockup 01 shows "happening in Norway" in amber. F1 updated. |
| Q-013 | Explore lists hearing loop and quiet filters, but the URL list only had `stepFree`. | F2-AC1 | Proposed | Use the Q-005 list. F2 updated. |
| Q-014 | Some briefs used API methods or components missing from their **Uses** list. | F1, F3, F4, F6 | Decided | Allowed. The briefs now list them. |
| Q-015 | Checkout: "Escape or Close … releases the hold after confirm". A confirmation dialog, or after the order is confirmed? | F4-AC5 | Open | Ask "Leave checkout? Your tickets will be released." then release the hold. |
| Q-016 | Event editor venue step asks for "area", but `Venue` has no `area` field. | F7, F0 types | Decided | "Area" is the venue's `city`: one of the five Explore cities (`City` type in `packages/shared`), so the city filter works. F0 and F7 updated. |
| Q-017 | Types named without fields: `OrganizerStats`, `QueueStats`, `FailedJob`, `WebhookEvent`, and the `checkInTicket` result. | F0 task 5, F6, F8, F9 | Decided | F0 defines the fields from what the F6, F8 and F9 briefs and mockups display; the human reviews them in the F0 PR. |
| Q-018 | Public event links: id or slug? The route is `/events/[eventId]`; F7 shows a slug URL. | F3, F7, F0 task 6 | Decided | Public links use the slug: `/events/[slug]` and `/events/[slug]/checkout`. The page also accepts an id (`getEvent(idOrSlug)`). Slugs are unique; a renamed event keeps its old slug working (M6). Organizer routes keep the id. Routes, F0, F3, F4 updated. |
| Q-019 | One issue per feature, or a parent issue with slice issues? The agents work in slices of under 400 lines; the docs assumed one issue per feature. | R-GIT, how-we-work, agents | Decided | Parent issue per brief, slice issues under it, each with one `area:` label and `Part of #<parent>`. |
| Q-020 | Who builds F0, contract changes and `chore/shared-updates`? The web and API agents may not edit `packages/shared`. | agents, F0 | Decided | A `foundation-agent` for `area:shared` slices. Contract changes need a decided `Q-###` first. |
| Q-021 | Mockups 05–07 show checkout as Tickets → **Review and pay** (with the details form inside it) → Confirmation. There is no Details step, and mockup 05 says the hold starts when you leave step 1. The brief has a separate Details step and starts the hold there. | F4 | Decided | Follow the mockups. Step 1 **Tickets**, step 2 **Details and payment** (form, summary, terms, Pay), then the **Confirmation** screen. Continuing from step 1 creates the hold; the countdown shows on step 2. Counter "Step N of 2"; Confirmation has none. `?step=tickets\|pay\|done`. F4 updated. |
| Q-022 | How are the service fee and VAT worked out? Mockup 06 shows "Service fee NOK 75" for 3 tickets and "VAT included NOK 190"; no brief or type defines either. | F4, F0 types | Decided | The API calculates; the UI only displays. Holds and orders carry `fee: Money`. Mock: NOK 25 fee per ticket. No VAT line until a VAT rule is decided (new question when needed). F0 and F4 updated. |
| Q-023 | Categories differ on every screen: Explore filter (Music & Concerts, Nightlife, …), Calendar legend (Jazz, Indie and rock, …), Editor tiles (Concert, Club night, …). Event cards show Jazz, Indie, Choir, Folk. | F0 types, F2, F7 | Decided | One `Category` list in `packages/shared`: `concert`, `club_night`, `festival`, `conference`, `arts_culture`, `food_drink`. Labels like "Jazz" or "Folk" are free-text `genre` tags on the event. F0, F2, F7 updated. |
| Q-024 | The logo mark is orange in every mockup, but R-DESIGN-7 says `blue-dark`. | R-DESIGN-7, F0 | Decided | Orange, like the mockups: mark in `action` with a `primary` "T". R-DESIGN-7 updated. |
| Q-025 | Mockups use light tinted backgrounds that are not tokens: green behind "Verified with BankID", "On sale" and the check-in Valid card; peach behind the hold timer and "Few left"; a green icon tile in Highlights. R-DESIGN-1 forbids new colors. | R-DESIGN, ADR-008, F3, F4, F6, F8 | Decided | Add three tokens: `success-soft` `#DCFCE7`, `warning-soft` `#FEF3C7`, `danger-soft` `#FEE2E2`, always with their status color as text (contrast 6.5, 6.4 and 5.3 to 1). R-DESIGN and ADR-008 updated. |
| Q-026 | Cards and tables show "Few left" and "New", and tiers have colored accent bars that differ between checkout (green, orange, blue) and the dashboard donut (amber, blue, navy). None of these are defined. | F0 `StatusTag`, F2, F4, F6 | Decided | "Few left" when under 10% of an event's tickets remain; "New" when published in the last 7 days. Both are computed by `eventBadges(event)`, not stored as `EventStatus`. Tier accents use one fixed token order everywhere: `blue-dark`, `amber`, `primary`, `sky`. F0 updated. |
| Q-027 | The editor shows the public link as `billett.bamtechs.com/e/<slug>`, but there is no `/e/` route. | F7, Q-018, routes | Open | No new route. Show `/events/<slug>` (follows Q-018). |
| Q-028 | Smaller mockup extras that no brief mentions: organizer rating and "2 100+ going" (04), "Add custom" highlight (10), "Showing 5 tickets in 2 orders" (08), the owner sidebar with Organizers, All events and Settings (12), the check-in "Live" badge (11), the calendar's Today and arrow buttons and its category-only filter (03), and an events count in the editor link field. | F2, F3, F5, F7, F8, F9 | Open | Build what the brief says. Leave out ratings and "going" counts (reviews are out of scope), custom highlights, and sidebar links to pages that don't exist (show Operations only). Today and arrow buttons and the order count are fine to build. The calendar keeps all Explore filters (F2-AC1). |
| Q-029 | Several mockup states have no picture: the pending-payment wait (F4-AC7), released hold, empty and error states, Already used / Not valid / Wrong event at check-in, the other six editor steps, and mobile layouts except check-in. | all briefs | Open | Build them from the brief with existing components and tokens. Mockup sample data is not consistent (weekdays belong to 2026, filters don't match results, totals differ): fixtures must not copy it. |
| Q-030 | F7 requires alt text for the cover image, but `Event` has no field for it. | F0 types, F1, F2, F3, F7 | Decided | Add a required `coverAlt: string` to `Event`. One cover image per event. Every `<img>` of the cover uses it. F0 updated. |
| Q-031 | How large may a cover image be, and where is it stored? | F7, M4 | Decided | The browser compresses every cover before upload: 1600 px wide WebP, quality 0.8 stepping down to at least 0.6 until the file is at most 500 KB (measured: a grainy 16:9 photo is 420 KB at 0.8, 301 KB at 0.6, with no visible loss). Typical photos end up 200–500 KB. Accepted inputs: JPEG, PNG or WebP. The API refuses files over 2 MB. One image per event; replacing it deletes the old file. Storage: Azure Blob Storage from M4 (ADR when built); mock images live in `apps/web-app/public/covers/`. |
| Q-032 | F8 shows checked-in / total and the last 5 check-ins before the first scan, but no API method returns them. | F0 task 6, F8 | Proposed | Add `getCheckInSummary(eventId)`: `{ checkedIn, total, recent }`, `recent` being the last 5 check-ins (code, outcome, time). `checkInTicket` results carry the new counts. F0 and F8 updated. |

Old IDs `Q1`–`Q9` from earlier drafts map to Q-011–Q-018, except `Q9`, which became Q-010.
