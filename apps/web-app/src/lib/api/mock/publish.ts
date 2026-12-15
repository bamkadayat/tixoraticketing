import type { City, DraftStepData, Event, EventDraft, PublishWhen, Venue } from "@tixora/shared";
import type { EditorApi } from "../types.ts";
import { ORGANIZER_ID } from "./checkin.ts";
import { drafts, findDraft, saveStep } from "./drafts.ts";
import { events } from "./fixtures/events.ts";
import { venues } from "./fixtures/venues.ts";
import { once } from "./idempotency.ts";
import { failure, respond } from "./respond.ts";

/* New venues get their city's centre until the real API looks up the address (M4). */
const centre: Record<City, [number, number]> = {
  Oslo: [59.913, 10.752],
  Bergen: [60.392, 5.324],
  Trondheim: [63.43, 10.395],
  Stavanger: [58.97, 5.733],
  Tromsø: [69.649, 18.956],
};

function venueOf(step: DraftStepData["venue"], access: Venue["accessibility"]): Venue {
  const known = Object.values(venues).find((v) => v.id === step.venueId);
  const [lat, lng] = centre[step.city];
  const { venueId, ...fields } = step;
  return { ...(known ?? { id: `v-${String(Date.now())}`, lat, lng }), ...fields, accessibility: access };
}

function complete(d: EventDraft) {
  const { basics, dates, venue, tickets, media, accessibility } = d;
  if (!basics || !dates || !venue || !tickets || !media || !accessibility) {
    throw failure("VALIDATION_FAILED", "Finish every step before publishing");
  }
  return { basics, dates, venue, tickets, media, accessibility };
}

/* "now" puts the event on sale; a later time makes it "scheduled" (F7-AC8). */
function publish(id: string, when: PublishWhen): Event {
  const draft = findDraft(id);
  const s = complete(draft);
  if (when !== "now" && Date.parse(when) <= Date.now())
    throw failure("VALIDATION_FAILED", "Pick a time in the future");
  const old = events.find((e) => e.id === id);
  const tiers = s.tickets.tiers.map((t, i) => {
    const tierId = t.id ?? `${s.basics.slug}-t${String(i + 1)}`;
    return { ...t, id: tierId, sold: draft.soldByTier[tierId] ?? 0 };
  });
  const left = tiers.reduce((sum, t) => sum + t.quantity - t.sold, 0);
  const event: Event = {
    ...s.basics,
    ...s.media,
    id,
    venue: venueOf(s.venue, s.accessibility),
    dates: s.dates.dates.map((d, i) => ({
      ...d,
      id: d.id ?? `${s.basics.slug}-d${String(i + 1)}`,
      remaining: left,
    })),
    tiers,
    organizerId: ORGANIZER_ID,
    status: when === "now" ? "on_sale" : "scheduled",
    publishedAt: when === "now" ? (old?.publishedAt ?? new Date().toISOString()) : when,
    timeZone: "Europe/Oslo",
    currency: "NOK",
  };
  if (old === undefined) events.push(event);
  else events.splice(events.indexOf(old), 1, event);
  drafts.delete(id);
  return event;
}

export const editorApi: EditorApi = {
  getEventDraft: (id) => respond(() => findDraft(id)),
  saveEventDraft: (draftId, step, data, key) => respond(() => once(key, () => saveStep(draftId, step, data))),
  publishEvent: (id, when, key) => respond(() => once(key, () => publish(id, when))),
};
