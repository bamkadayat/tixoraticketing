import { cache } from "react";
import { notFound } from "next/navigation";
import type { Event } from "@tixora/shared";
import { api, ApiRequestError } from "@/lib/api";

/* Loads by slug or id (Q-018). React cache lets generateMetadata and the page share one call per
   request; the mock does not use fetch, so Next.js can't dedupe it. Drafts aren't public, so they show
   Not Found like an unknown event. Other errors go to the error boundary. */
export const loadEvent = cache(async (idOrSlug: string): Promise<Event> => {
  let event: Event;
  try {
    event = await api.getEvent(idOrSlug);
  } catch (error) {
    if (error instanceof ApiRequestError && error.error.code === "NOT_FOUND") notFound();
    throw error;
  }
  if (event.status === "draft") notFound();
  return event;
});
