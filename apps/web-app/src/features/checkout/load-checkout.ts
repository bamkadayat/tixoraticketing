import { cache } from "react";
import { notFound, redirect } from "next/navigation";
import type { Event, Hold } from "@tixora/shared";
import { isStep } from "@/features/checkout/steps";
import { api, ApiRequestError } from "@/lib/api";

export type CheckoutStep = "tickets" | "pay" | "done";
type Checkout = { event: Event; step: CheckoutStep; hold: Hold | null };
type Search = Record<string, string | string[] | undefined>;

const failedWith = (error: unknown, codes: string[]) =>
  error instanceof ApiRequestError && codes.includes(error.error.code);

/* By slug or id (Q-018). Drafts aren't public, so they are Not Found like an unknown event. Cached per
   request, so the page title and the page share one call. */
export const loadEvent = cache(async (idOrSlug: string): Promise<Event> => {
  let event: Event;
  try {
    event = await api.getEvent(idOrSlug);
  } catch (error) {
    if (failedWith(error, ["NOT_FOUND"])) notFound();
    throw error;
  }
  if (event.status === "draft") notFound();
  return event;
});

/* A hold that is gone, expired or for another event can't be paid; null sends the buyer to step 1. */
async function loadHold(id: string, eventId: string): Promise<Hold | null> {
  try {
    const hold = await api.getHold(id);
    return hold.eventId === eventId ? hold : null;
  } catch (error) {
    if (failedWith(error, ["NOT_FOUND", "HOLD_EXPIRED"])) return null;
    throw error;
  }
}

/* Step state lives in the URL, so a refresh keeps your place (F4-AC1). An unknown step, or step 2
   without a usable hold, redirects to step 1 so the URL always says where the buyer is. */
export async function loadCheckout(idOrSlug: string, search: Search): Promise<Checkout> {
  const event = await loadEvent(idOrSlug);
  const stepOne = `/events/${event.slug}/checkout?step=tickets`;
  if (search.step === undefined) return { event, step: "tickets", hold: null };
  if (!isStep(search.step)) redirect(stepOne);
  if (search.step !== "pay") return { event, step: search.step, hold: null };
  const hold = typeof search.hold === "string" ? await loadHold(search.hold, event.id) : null;
  if (hold === null) redirect(stepOne);
  return { event, step: "pay", hold };
}
