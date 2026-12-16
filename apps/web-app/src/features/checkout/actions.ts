"use server";

import { holdSchema, type ApiError, type OrderLine } from "@tixora/shared";
import { api, ApiRequestError } from "@/lib/api";

type HoldInput = { eventId: string; dateId: string; lines: OrderLine[]; key: string };
type HoldResult = { holdId: string } | { error: ApiError["code"] };

const cartSchema = holdSchema.pick({ eventId: true, dateId: true, lines: true });

/* Continue on step 1 (F4-AC3): holds the cart with the buyer's idempotency key. A failure comes back as
   its code, so the buyer keeps the cart and sees why inline. */
export async function holdTickets(input: HoldInput): Promise<HoldResult> {
  const cart = cartSchema.safeParse(input);
  if (!cart.success || typeof input.key !== "string" || input.key === "")
    return { error: "VALIDATION_FAILED" };
  try {
    const { eventId, dateId, lines } = cart.data;
    return { holdId: (await api.createHold(eventId, dateId, lines, input.key)).id };
  } catch (error) {
    return { error: error instanceof ApiRequestError ? error.error.code : "CONFLICT" };
  }
}

/* Checkout writes run on the server, so the mock keeps holds in the server process and a refreshed
   page can read them back (F4-AC1). The real API checks who owns the hold (M4). */
export async function releaseHold(id: string): Promise<void> {
  await api.releaseHold(id);
}
