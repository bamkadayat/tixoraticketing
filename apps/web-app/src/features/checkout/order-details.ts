import type { Event, Order } from "@tixora/shared";
import { formatDateTime, formatMoney, orderStatusLabel } from "@/lib/format";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/* What the buyer sees as the order number: a real order's UUID shortens to its first 8 characters
   ("A4DE37D6"); mock ids like "TX-48213" stay as they are. URLs and API calls keep the full id. */
export const orderRef = (id: string): string => (UUID.test(id) ? id.slice(0, 8).toUpperCase() : id);

type OrderItem = { tierId: string; index: number; name: string; quantity: number };

/* The order's lines with tier names, and each tier's position for its accent bar (Q-026). */
export const orderItems = (event: Event, order: Order): OrderItem[] =>
  order.lines.map((line) => {
    const index = event.tiers.findIndex((t) => t.id === line.tierId);
    return { ...line, index, name: event.tiers[index]?.name ?? "Ticket" };
  });

/* "Fri, Jan 30, 17:00 · Tøyenparken, Oslo": the order's evening in the event's time zone (Q-006). */
export function orderPlace(event: Event, order: Order): string {
  const date = event.dates.find((d) => d.id === order.dateId);
  const where = `${event.venue.name}, ${event.venue.city}`;
  return date === undefined ? where : `${formatDateTime(date.startsAt, event.timeZone)} · ${where}`;
}

/* The downloaded receipt: plain text, made on the server so dates match the page. There is no ticket
   PDF until real tickets exist (M4). */
export const receiptText = (event: Event, order: Order): string =>
  [
    `Tixora order ${orderRef(order.id)}`,
    orderStatusLabel(order.status),
    "",
    event.title,
    orderPlace(event, order),
    "",
    ...orderItems(event, order).map((item) => `${String(item.quantity)} × ${item.name}`),
    `Service fee: ${formatMoney(order.fee)}`,
    `Total: ${formatMoney(order.total)}`,
    "",
    "Keep this receipt: it's your proof of purchase.",
    "",
  ].join("\n");
