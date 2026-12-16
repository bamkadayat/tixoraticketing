import { MAX_TICKETS_PER_ORDER, type Event, type Hold, type OrderLine, type Quote } from "@tixora/shared";
import { events } from "./fixtures/events.ts";
import { failure, notFound } from "./respond.ts";

const HOLD_MS = 30 * 60_000;
const FEE_PER_TICKET = 2500;

const holds = new Map<string, Hold>();
const expired = new Set<string>();
let lastId = 0;

export const expiredHoldCount = () => expired.size;

export const ticketCount = (lines: OrderLine[]) => lines.reduce((sum, l) => sum + l.quantity, 0);

export function findEvent(eventId: string): Event {
  const event = events.find((e) => e.id === eventId);
  if (event === undefined) throw notFound("Event");
  return event;
}

function held(tierId: string): number {
  let sum = 0;
  for (const hold of holds.values()) sum += ticketCount(hold.lines.filter((l) => l.tierId === tierId));
  return sum;
}

function checkStock(event: Event, lines: OrderLine[]): void {
  for (const line of lines) {
    const tier = event.tiers.find((t) => t.id === line.tierId);
    if (tier === undefined) throw notFound("Ticket tier");
    if (tier.quantity - tier.sold - held(tier.id) < line.quantity) {
      throw failure("SOLD_OUT", `Not enough ${tier.name} tickets left`);
    }
  }
}

/* Checks the date and the 1–6 ticket limit, then prices the lines. The fee comes from here, not the UI (Q-022). */
function priceCart(event: Event, dateId: string, lines: OrderLine[]): Quote {
  if (!event.dates.some((d) => d.id === dateId)) throw notFound("Event date");
  const count = ticketCount(lines);
  if (count < 1 || count > MAX_TICKETS_PER_ORDER) {
    throw failure("VALIDATION_FAILED", `Choose 1 to ${String(MAX_TICKETS_PER_ORDER)} tickets`);
  }
  let subtotal = 0;
  for (const line of lines) {
    const tier = event.tiers.find((t) => t.id === line.tierId);
    if (tier === undefined) throw notFound("Ticket tier");
    subtotal += tier.price.amount * line.quantity;
  }
  const fee = count * FEE_PER_TICKET;
  const nok = (amount: number) => ({ amount, currency: "NOK" as const });
  return { subtotal: nok(subtotal), fee: nok(fee), total: nok(subtotal + fee) };
}

/* The live cart's price (Q-041). No stock check: createHold does that. */
export const quoteCart = (eventId: string, dateId: string, lines: OrderLine[]): Quote =>
  priceCart(findEvent(eventId), dateId, lines);

/* Reserves stock for 30 minutes (Q-007). */
export function placeHold(eventId: string, dateId: string, lines: OrderLine[]): Hold {
  const event = findEvent(eventId);
  const { fee } = priceCart(event, dateId, lines);
  const date = event.dates.find((d) => d.id === dateId);
  if (date === undefined) throw notFound("Event date");
  const count = ticketCount(lines);
  checkStock(event, lines);
  if (date.remaining < count) throw failure("SOLD_OUT", "Not enough tickets left for this date");
  date.remaining -= count;
  lastId += 1;
  const hold: Hold = {
    id: `h${String(lastId)}`,
    eventId,
    dateId,
    lines,
    fee,
    expiresAt: new Date(Date.now() + HOLD_MS).toISOString(),
  };
  holds.set(hold.id, hold);
  return hold;
}

/* Gives the stock back, or keeps it taken when an order now owns it. Safe to call twice. */
export function dropHold(id: string, restock: boolean): void {
  const hold = holds.get(id);
  if (hold === undefined) return;
  holds.delete(id);
  const date = findEvent(hold.eventId).dates.find((d) => d.id === hold.dateId);
  if (restock && date !== undefined) date.remaining += ticketCount(hold.lines);
}

/* Expired holds are released when read (Q-007). */
export function findHold(id: string): Hold {
  const hold = holds.get(id);
  if (hold !== undefined && Date.parse(hold.expiresAt) <= Date.now()) {
    dropHold(id, true);
    expired.add(id);
  }
  if (expired.has(id)) throw failure("HOLD_EXPIRED", "Your tickets were released");
  if (hold === undefined) throw notFound("Hold");
  return hold;
}
