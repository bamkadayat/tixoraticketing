import { quoteOnServer } from "./quote-action.ts";
import { serverApi } from "./server-api.ts";
import type { RemoteApi } from "./types.ts";

/* Each call picks the mock or the real API when it runs (B5). Only quoteCart is called from the browser,
   and it goes through the server action. */
export const remoteApi: RemoteApi = {
  listEvents: async (query) => (await serverApi()).listEvents(query),
  getEvent: async (idOrSlug) => (await serverApi()).getEvent(idOrSlug),
  getOrganizer: async (id) => (await serverApi()).getOrganizer(id),
  quoteCart: async (eventId, dateId, lines) =>
    typeof window === "undefined"
      ? (await serverApi()).quoteCart(eventId, dateId, lines)
      : quoteOnServer(eventId, dateId, lines),
  createHold: async (eventId, dateId, lines, key) =>
    (await serverApi()).createHold(eventId, dateId, lines, key),
  getHold: async (id) => (await serverApi()).getHold(id),
  releaseHold: async (id) => (await serverApi()).releaseHold(id),
  createOrder: async (holdId, attendee, key) => (await serverApi()).createOrder(holdId, attendee, key),
  getOrder: async (id) => (await serverApi()).getOrder(id),
  listMyOrders: async (query) => (await serverApi()).listMyOrders(query),
};
