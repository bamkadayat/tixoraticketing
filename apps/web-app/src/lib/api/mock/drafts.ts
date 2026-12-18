import { draftStepSchemas, type DraftStep, type Event, type EventDraft } from "@tixora/shared";
import { ownEvent } from "./checkin.ts";
import { events } from "./fixtures/events.ts";
import { ApiRequestError } from "../error.ts";
import { failure, notFound } from "./respond.ts";

export const drafts = new Map<string, EventDraft>();
let lastId = 100;

function fromEvent(e: Event): EventDraft {
  const v = e.venue;
  return {
    id: e.id,
    status: e.status,
    savedAt: new Date().toISOString(),
    basics: {
      title: e.title,
      slug: e.slug,
      description: e.description,
      highlights: e.highlights,
      category: e.category,
      ...(e.genre === undefined ? {} : { genre: e.genre }),
    },
    dates: { dates: e.dates.map(({ remaining, ...date }) => date) },
    venue: { venueId: v.id, name: v.name, address: v.address, city: v.city, postalCode: v.postalCode },
    tickets: { tiers: e.tiers.map(({ sold, ...tier }) => tier) },
    media: { coverImage: e.coverImage, coverAlt: e.coverAlt },
    accessibility: v.accessibility,
    soldByTier: Object.fromEntries(e.tiers.map((t) => [t.id, t.sold])),
  };
}

/* A saved draft, or a new draft copy of one of the organizer's own events (edit mode). */
export function findDraft(id: string): EventDraft {
  const draft = drafts.get(id) ?? (events.some((e) => e.id === id) ? fromEvent(ownEvent(id)) : undefined);
  if (draft === undefined) throw notFound("Draft");
  drafts.set(id, draft);
  return draft;
}

function checkRules(
  draftId: string | null,
  step: DraftStep,
  data: unknown,
  sold: Record<string, number>,
): void {
  if (step === "basics") {
    const slug = (data as { slug: string }).slug;
    const taken = [...events, ...drafts.values()].some(
      (x) => x.id !== draftId && ("slug" in x ? x.slug : x.basics?.slug) === slug,
    );
    if (taken) throw failure("CONFLICT", "This event link is already taken");
  }
  if (step === "tickets") {
    for (const tier of (data as { tiers: { id?: string; name: string; quantity: number }[] }).tiers) {
      const min = tier.id === undefined ? 0 : (sold[tier.id] ?? 0);
      if (tier.quantity < min) {
        throw failure("VALIDATION_FAILED", `${tier.name}: ${String(min)} tickets are already sold`);
      }
    }
  }
}

/* Validates one step with its shared schema, then saves it (F7-AC3, F7-AC4). */
export function saveStep(draftId: string | null, step: DraftStep, data: unknown): EventDraft {
  const parsed = draftStepSchemas[step].safeParse(data);
  if (!parsed.success) {
    const details = parsed.error.issues.map((i) => ({ path: i.path.join("."), message: i.message }));
    throw new ApiRequestError({
      code: "VALIDATION_FAILED",
      message: "Check the highlighted fields",
      details,
    });
  }
  const current = draftId === null ? undefined : findDraft(draftId);
  checkRules(draftId, step, parsed.data, current?.soldByTier ?? {});
  if (current === undefined) lastId += 1;
  const draft = {
    ...(current ?? { id: `e${String(lastId)}`, status: "draft", soldByTier: {} }),
    [step]: parsed.data,
    savedAt: new Date().toISOString(),
  } as EventDraft;
  drafts.set(draft.id, draft);
  return draft;
}
