import type { Order } from "@tixora/shared";
import type { CheckoutApi, TicketsApi } from "../types.ts";
import { saved } from "./events.ts";
import { events } from "./fixtures/events.ts";
import { dropHold, findEvent, findHold, placeHold, quoteCart } from "./holds.ts";
import { once } from "./idempotency.ts";
import { findOrder, orders, placeOrder } from "./orders.ts";
import { respond } from "./respond.ts";

export const checkoutApi: CheckoutApi = {
  quoteCart: (eventId, dateId, lines) => respond(() => quoteCart(eventId, dateId, lines)),
  createHold: (eventId, dateId, lines, key) =>
    respond(() => once(key, () => placeHold(eventId, dateId, lines))),
  getHold: (id) => respond(() => findHold(id)),
  releaseHold: (id) =>
    respond(() => {
      dropHold(id, true);
    }),
  createOrder: (holdId, attendee, key) => respond(() => once(key, () => placeOrder(holdId, attendee))),
  getOrder: (id) => respond(() => findOrder(id)),
};

const lastEnd = (eventId: string) => Date.parse(findEvent(eventId).dates.at(-1)?.endsAt ?? "");
/* When the order's evening starts, for sorting: Upcoming soonest first, Past most recent first. */
const startOf = (order: Order) =>
  Date.parse(findEvent(order.eventId).dates.find((d) => d.id === order.dateId)?.startsAt ?? "");
/* Like GET /me/orders: newest first, ties by ID, both descending. */
const newestFirst = (a: Order, b: Order) =>
  Date.parse(b.createdAt) - Date.parse(a.createdAt) || b.id.localeCompare(a.id);

/* The mock has one attendee, so every confirmed order is "mine". Real ownership by email arrives in M5 (Q-010). */
export const ticketsApi: TicketsApi = {
  listMyTickets: (tab) =>
    respond(() => {
      if (tab === "saved") return { tab, events: events.filter((e) => saved.has(e.id)) };
      const now = Date.now();
      const mine = [...orders.values()]
        .filter((r) => r.order.status === "confirmed" && lastEnd(r.order.eventId) < now === (tab === "past"))
        .sort((a, b) => (startOf(a.order) - startOf(b.order)) * (tab === "past" ? -1 : 1))
        .map((r) => ({ order: r.order, event: findEvent(r.order.eventId), tickets: r.tickets }));
      return { tab, orders: mine };
    }),
  /* The paid orders, as the API lists them; the cursor is an offset, as in listEvents. */
  listMyOrders: (query = {}) =>
    respond(() => {
      const mine = [...orders.values()]
        .filter((r) => r.order.status === "paid" || r.order.status === "confirmed")
        .sort((a, b) => newestFirst(a.order, b.order))
        .map((r) => ({ order: r.order, event: findEvent(r.order.eventId), tickets: r.tickets }));
      const start = Number(query.cursor ?? 0);
      const end = start + (query.limit ?? 20);
      return { items: mine.slice(start, end), nextCursor: end < mine.length ? String(end) : null };
    }),
};
