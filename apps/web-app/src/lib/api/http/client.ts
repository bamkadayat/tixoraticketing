import {
  createdOrderSchema,
  eventSchema,
  holdSchema,
  orderSchema,
  organizerSchema,
  pageSchema,
  quoteSchema,
  ticketOrderPageSchema,
} from "@tixora/shared";
import type { EventQuery, RemoteApi } from "../types.ts";
import { request, requestEmpty } from "./request.ts";

const pageOfEvents = pageSchema(eventSchema);
const id = encodeURIComponent;

/* Filters and paging as query parameters; booleans go as "true" or "false" (Q-004, Q-005). */
function toQuery(query: EventQuery): string {
  const params = new URLSearchParams();
  for (const [name, value] of Object.entries(query)) {
    if (value !== undefined) params.set(name, String(value));
  }
  const text = params.toString();
  return text === "" ? "" : `?${text}`;
}

/* The real API (B1–B3) for the operations it serves; every answer is parsed with the shared schema. */
export const httpApi: RemoteApi = {
  listEvents: (query) => request(pageOfEvents, `/events${toQuery(query)}`),
  getEvent: (idOrSlug) => request(eventSchema, `/events/${id(idOrSlug)}`),
  getOrganizer: (organizerId) => request(organizerSchema, `/organizers/${id(organizerId)}`),
  quoteCart: (eventId, dateId, lines) =>
    request(quoteSchema, "/quotes", { method: "POST", body: { eventId, dateId, lines } }),
  createHold: (eventId, dateId, lines, key) =>
    request(holdSchema, "/holds", { method: "POST", body: { eventId, dateId, lines }, key }),
  getHold: (holdId) => request(holdSchema, `/holds/${id(holdId)}`),
  releaseHold: (holdId) => requestEmpty(`/holds/${id(holdId)}`, { method: "DELETE" }),
  createOrder: (holdId, attendee, key) =>
    request(createdOrderSchema, "/orders", { method: "POST", body: { holdId, attendee }, key }),
  getOrder: (orderId) => request(orderSchema, `/orders/${id(orderId)}`),
  /* request() forwards the session cookie; without a session the API answers 401 NOT_AUTHENTICATED. */
  listMyOrders: (query = {}) => request(ticketOrderPageSchema, `/me/orders${toQuery(query)}`),
};
