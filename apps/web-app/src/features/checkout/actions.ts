"use server";

import { attendeeSchema, holdSchema, type ApiError, type Attendee, type OrderLine } from "@tixora/shared";
import { api, ApiRequestError } from "@/lib/api";

type HoldInput = { eventId: string; dateId: string; lines: OrderLine[]; key: string };
type HoldResult = { holdId: string } | { error: ApiError["code"] };
type PayInput = { holdId: string; attendee: Attendee; key: string };
type PayResult = { checkoutUrl: string } | { error: ApiError["code"] };

const codeOf = (error: unknown): ApiError["code"] =>
  error instanceof ApiRequestError ? error.error.code : "CONFLICT";
const isKey = (key: unknown) => typeof key === "string" && key !== "";

const cartSchema = holdSchema.pick({ eventId: true, dateId: true, lines: true });

/* Continue on step 1 (F4-AC3): holds the cart with the buyer's idempotency key. A failure comes back as
   its code, so the buyer keeps the cart and sees why inline. */
export async function holdTickets(input: HoldInput): Promise<HoldResult> {
  const cart = cartSchema.safeParse(input);
  if (!cart.success || !isKey(input.key)) return { error: "VALIDATION_FAILED" };
  try {
    const { eventId, dateId, lines } = cart.data;
    return { holdId: (await api.createHold(eventId, dateId, lines, input.key)).id };
  } catch (error) {
    return { error: codeOf(error) };
  }
}

/* Pay (F4-AC3, Q-001): creates the order as pending_payment with the buyer's idempotency key (Q-003).
   The page then goes to the order's checkout URL: Stripe Checkout, or step 3 on the mock (B5). */
export async function payOrder(input: PayInput): Promise<PayResult> {
  const attendee = attendeeSchema.safeParse(input.attendee);
  if (!attendee.success || typeof input.holdId !== "string" || !isKey(input.key))
    return { error: "VALIDATION_FAILED" };
  try {
    return { checkoutUrl: (await api.createOrder(input.holdId, attendee.data, input.key)).checkoutUrl };
  } catch (error) {
    return { error: codeOf(error) };
  }
}

/* Checkout writes run on the server, so the mock keeps holds in the server process and a refreshed
   page can read them back (F4-AC1). The real API checks who owns the hold (M4). */
export async function releaseHold(id: string): Promise<void> {
  await api.releaseHold(id);
}
