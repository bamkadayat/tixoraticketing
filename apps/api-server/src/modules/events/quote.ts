import type { Db } from "@tixora/db";
import type { Money, Quote, QuoteRequest } from "@tixora/shared";
import { ApiError, notFound } from "../../middleware/errors.ts";

/* Q-022: NOK 25 per ticket, in øre. */
const FEE_PER_TICKET = 2500;

const nok = (amount: number): Money => ({ amount, currency: "NOK" });

/* Q-041: prices the cart from the database's prices, never from the request. No stock check: holds do that.
   Also says whether the event is on sale, which a hold needs. */
export async function priceCart(db: Db, request: QuoteRequest): Promise<{ quote: Quote; onSale: boolean }> {
  const tierIds = request.lines.map((l) => l.tierId);
  const event = await db.event.findUnique({
    where: { id: request.eventId },
    select: {
      status: true,
      dates: { where: { id: request.dateId }, select: { id: true } },
      tiers: { where: { id: { in: tierIds } }, select: { id: true, priceAmount: true } },
    },
  });
  if (event === null || event.status === "draft") throw notFound("Event");
  if (event.dates.length === 0) {
    throw new ApiError("VALIDATION_FAILED", "The date is not part of this event", { dateId: request.dateId });
  }
  const prices = new Map(event.tiers.map((t) => [t.id, t.priceAmount]));
  const unknown = tierIds.filter((id) => !prices.has(id));
  if (unknown.length > 0) {
    throw new ApiError("VALIDATION_FAILED", "A ticket tier is not part of this event", { tierIds: unknown });
  }
  const subtotal = request.lines.reduce((sum, l) => sum + (prices.get(l.tierId) ?? 0) * l.quantity, 0);
  const fee = request.lines.reduce((sum, l) => sum + l.quantity, 0) * FEE_PER_TICKET;
  const quote = { subtotal: nok(subtotal), fee: nok(fee), total: nok(subtotal + fee) };
  return { quote, onSale: event.status === "on_sale" };
}

export const quoteCart = async (db: Db, request: QuoteRequest) => (await priceCart(db, request)).quote;
