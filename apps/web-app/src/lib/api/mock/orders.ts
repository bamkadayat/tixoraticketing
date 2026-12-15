import type { Attendee, Order, OrderLine, Ticket } from "@tixora/shared";
import { seededOrders } from "./fixtures/orders.ts";
import { dropHold, findEvent, findHold, ticketCount } from "./holds.ts";
import { notFound } from "./respond.ts";
import { issueTickets } from "./tickets.ts";

export type OrderRecord = { order: Order; attendee: Attendee; tickets: Ticket[] };

export const orders = new Map<string, OrderRecord>(seededOrders.map((r) => [r.order.id, r]));
let lastNumber = 48_210;

const tierName = (eventId: string) => (tierId: string) =>
  findEvent(eventId).tiers.find((t) => t.id === tierId)?.name ?? "Ticket";

function subtotal(eventId: string, lines: OrderLine[]): number {
  const tiers = findEvent(eventId).tiers;
  return lines.reduce(
    (sum, l) => sum + (tiers.find((t) => t.id === l.tierId)?.price.amount ?? 0) * l.quantity,
    0,
  );
}

/* Payment result, as the Stripe webhook will report it in M4. An email ending in "@fail.test" fails,
   so the failed state can be checked by hand (F4-AC7). */
function settle(record: OrderRecord): void {
  const { order } = record;
  if (record.attendee.email.endsWith("@fail.test")) {
    order.status = "failed";
    const date = findEvent(order.eventId).dates.find((d) => d.id === order.dateId);
    if (date !== undefined) date.remaining += ticketCount(order.lines);
    return;
  }
  for (const line of order.lines) {
    const tier = findEvent(order.eventId).tiers.find((t) => t.id === line.tierId);
    if (tier !== undefined) tier.sold += line.quantity;
  }
  order.status = "confirmed";
  record.tickets = issueTickets(order, tierName(order.eventId), record.attendee.name);
}

/* Q-001: the order starts as pending_payment and is settled 2–4 seconds later. */
export function placeOrder(holdId: string, attendee: Attendee): { order: Order; checkoutUrl: string } {
  const hold = findHold(holdId);
  lastNumber += 1;
  const order: Order = {
    id: `TX-${String(lastNumber)}`,
    eventId: hold.eventId,
    dateId: hold.dateId,
    lines: hold.lines,
    total: { amount: subtotal(hold.eventId, hold.lines) + hold.fee.amount, currency: "NOK" },
    fee: hold.fee,
    status: "pending_payment",
    createdAt: new Date().toISOString(),
  };
  dropHold(holdId, false);
  const record: OrderRecord = { order, attendee, tickets: [] };
  orders.set(order.id, record);
  setTimeout(
    () => {
      settle(record);
    },
    2000 + Math.random() * 2000,
  );
  /* The mock has no payment page: its checkout URL is the confirmation step. */
  const slug = findEvent(order.eventId).slug;
  return { order, checkoutUrl: `/events/${slug}/checkout?step=done&order=${order.id}` };
}

export function findOrder(id: string): Order {
  const record = orders.get(id);
  if (record === undefined) throw notFound("Order");
  return record.order;
}
