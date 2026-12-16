import type { Event, EventDate, Hold, Quote } from "@tixora/shared";
import { api } from "@/lib/api";

export type Prefill = { name: string; email: string };
type Payment = { date: EventDate; quote: Quote; prefill: Prefill };

/* Step 2's data. Prices come from the API (Q-022): the hold carries only the fee, so the quote for the
   held lines gives the subtotal and total, with the same fee (Q-041). A signed-in buyer's name and
   email are filled in; without a session, or if it can't be read, the form starts empty (Q-010). */
export async function loadPayment(event: Event, hold: Hold): Promise<Payment> {
  const date = event.dates.find((d) => d.id === hold.dateId);
  if (date === undefined) throw new Error(`Hold ${hold.id} is for an unknown date`);
  const [quote, session] = await Promise.all([
    api.quoteCart(hold.eventId, hold.dateId, hold.lines),
    api.getSession().catch(() => null),
  ]);
  const prefill =
    session === null ? { name: "", email: "" } : { name: session.user.name, email: session.user.email };
  return { date, quote, prefill };
}
