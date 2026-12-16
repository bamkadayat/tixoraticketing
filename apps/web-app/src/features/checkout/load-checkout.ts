import { cache } from "react";
import { notFound, redirect } from "next/navigation";
import type { Event, Hold, Order } from "@tixora/shared";
import { loadReleasedCart, type ReleasedCart } from "@/features/checkout/released-cart";
import { isStep } from "@/features/checkout/steps";
import { api, ApiRequestError } from "@/lib/api";

export type CheckoutStep = "tickets" | "pay" | "done";
export type Released = { cart: ReleasedCart | null } | null;
type Checkout = {
  event: Event;
  step: CheckoutStep;
  hold: Hold | null;
  released: Released;
  order: Order | null;
};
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

/* A hold that is gone, expired or for another event can't be paid: both send the buyer to step 1, and
   an expired one says so there (F4-AC4). */
async function loadHold(id: string, eventId: string): Promise<Hold | "expired" | null> {
  try {
    const hold = await api.getHold(id);
    return hold.eventId === eventId ? hold : null;
  } catch (error) {
    if (failedWith(error, ["HOLD_EXPIRED"])) return "expired";
    if (failedWith(error, ["NOT_FOUND"])) return null;
    throw error;
  }
}

/* The order on the confirmation step (F4-AC7). One that is gone or for another event can't be shown,
   so the buyer goes to step 1. */
async function loadOrder(id: unknown, eventId: string): Promise<Order | null> {
  if (typeof id !== "string") return null;
  try {
    const order = await api.getOrder(id);
    return order.eventId === eventId ? order : null;
  } catch (error) {
    if (failedWith(error, ["NOT_FOUND"])) return null;
    throw error;
  }
}

/* Step state lives in the URL, so a refresh keeps your place (F4-AC1). An unknown step, step 2 without
   a usable hold, or the confirmation without a usable order redirects to step 1, so the URL always
   says where the buyer is. */
export async function loadCheckout(idOrSlug: string, search: Search): Promise<Checkout> {
  const event = await loadEvent(idOrSlug);
  const stepOne = `/events/${event.slug}/checkout?step=tickets`;
  const none = { hold: null, released: null, order: null };
  if (search.step === undefined) return { event, step: "tickets", ...none };
  if (!isStep(search.step)) redirect(stepOne);
  if (search.step === "tickets" && search.released === "1") {
    const cart = await loadReleasedCart(event, search.date, search.tickets);
    return { event, step: "tickets", ...none, released: { cart } };
  }
  if (search.step === "tickets") return { event, step: "tickets", ...none };
  if (search.step === "done") {
    const order = await loadOrder(search.order, event.id);
    if (order === null) redirect(stepOne);
    return { event, step: "done", ...none, order };
  }
  const hold = typeof search.hold === "string" ? await loadHold(search.hold, event.id) : null;
  if (hold === "expired") redirect(`${stepOne}&released=1`);
  if (hold === null) redirect(stepOne);
  return { event, step: "pay", ...none, hold };
}
