import { MAX_TICKETS_PER_ORDER, type Event, type Hold, type OrderLine, type Quote } from "@tixora/shared";
import { api } from "@/lib/api";

export type ReleasedCart = { dateId: string; lines: OrderLine[]; quote: Quote | null };

/* Step 1 after a hold ran out (F4-AC4): `released=1` shows the notice, `date` and `tickets` keep the
   cart for Retry, e.g. `tickets=general:2,vip:1`. */
export const releasedHref = (slug: string, hold: Hold) => {
  const tickets = hold.lines.map((l) => `${encodeURIComponent(l.tierId)}:${String(l.quantity)}`);
  return `/events/${slug}/checkout?step=tickets&released=1&date=${encodeURIComponent(hold.dateId)}&tickets=${tickets.join(",")}`;
};

function parseLines(event: Event, tickets: string): OrderLine[] | null {
  const lines: OrderLine[] = [];
  for (const part of tickets.split(",")) {
    const [tierId = "", count = ""] = part.split(":");
    const quantity = Number(count);
    const known = event.tiers.some((t) => t.id === tierId) && !lines.some((l) => l.tierId === tierId);
    if (!known || !Number.isInteger(quantity) || quantity < 1) return null;
    lines.push({ tierId, quantity });
  }
  return lines.reduce((n, l) => n + l.quantity, 0) <= MAX_TICKETS_PER_ORDER ? lines : null;
}

/* The released cart from the URL with its price (Q-022). An unknown evening or tier, or more than 6
   tickets, drops the cart: the notice stays, without Retry. */
export async function loadReleasedCart(event: Event, date: unknown, tickets: unknown) {
  if (typeof date !== "string" || typeof tickets !== "string") return null;
  if (!event.dates.some((d) => d.id === date)) return null;
  const lines = parseLines(event, tickets);
  if (lines === null) return null;
  const quote = await api.quoteCart(event.id, date, lines).catch(() => null);
  return { dateId: date, lines, quote } satisfies ReleasedCart;
}
