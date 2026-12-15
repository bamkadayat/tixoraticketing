# F7 – Event editor (create and edit)

| | |
| --- | --- |
| **Agent** | web-agent (slice issues labelled `area:web`) |
| **Branch** | `feat/F7-<issue>-<slug>`, one per slice |
| **Routes** | `/organizer/events/new`, `/organizer/events/[eventId]/edit` |
| **Mockup** | [10](../product/mockups/organizer/10-create-event-step-1.png) |
| **Mockup questions** | Q-023, Q-027, Q-028 in [questions.md](../decisions/questions.md); Q-029 for states without a mockup |
| **Role** | organizer |
| **Depends on** | F0 |

## Goal

Organizers create and publish an event in under 10 minutes, one short step at a time, without a manual.

## Owns

- `apps/web-app/src/features/event-editor/**`
- `apps/web-app/src/app/organizer/events/**`

## Uses (from F0)

- API: `getEventDraft`, `saveEventDraft`, `publishEvent`
- Shared Zod schemas from `@tixora/shared`
- Components: `OrganizerContainer`, `StepList`, `ErrorState`

## What to build

Seven steps:

1. **Basic info:** title, event link (slug), description (with a disabled "Draft with AI" button until
   M7), highlights as choice tiles (max 4), category tiles (the six shared categories, Q-023),
   and an optional genre (free text, e.g. "Jazz").
2. **Date and time:** one or more dates, door time, start and end time.
3. **Venue:** pick a venue or add a new one (name, address, city from the shared `City` list – Q-016).
4. **Tickets:** tiers with name, price (entered in kroner, stored as `Money` in øre), quantity and sales window.
5. **Media:** cover image upload with alt text (required) and a preview. JPEG, PNG or WebP; compressed in the browser to at most 500 KB before upload, and the API refuses files over 2 MB (Q-030, Q-031).
6. **Accessibility:** step-free, hearing loop, accessible toilet, quiet zone, notes.
7. **Review and publish:** summary of all steps with Edit links, a preview of the event card, and
   publish now or at a chosen time.

## Acceptance criteria

- **F7-AC1** Page content sits in `OrganizerContainer`, so it lines up exactly with the navbar on desktop.
- **F7-AC2** The stepper sidebar shows done / current / upcoming with text. Reachable steps are links.
- **F7-AC3** Each step validates with its Zod schema before Continue. Errors are summarized at the top;
  the summary gets focus and links to each field.
- **F7-AC4** The draft is saved after every step ("Draft saved 10:42"). Leaving with unsaved changes asks for confirmation.
- **F7-AC5** Choice tiles are buttons with `aria-pressed` (highlights, max 4) or a radio group (category).
- **F7-AC6** The slug is generated from the title and can be edited. The full URL is shown (see Q-018).
- **F7-AC7** In edit mode, a tier's quantity can't go below tickets sold, and the field explains why.
- **F7-AC8** Publishing at a later time shows the status "Scheduled" and the time.

## Tests

- **F7-T1** Step validation and focus on the error summary (AC3)
- **F7-T2** Max 4 highlights (AC5)
- **F7-T3** Slug generation (AC6)
- **F7-T4** Draft saved indicator (AC4)
- **F7-T5** Edit mode quantity rule (AC7)
- **F7-T6** Publish flow (AC8)

## Out of scope

AI drafting and accessibility check (M7), recurring events, seat maps.
