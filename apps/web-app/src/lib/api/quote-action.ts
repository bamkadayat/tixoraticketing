"use server";

import { quoteRequestSchema, type OrderLine, type Quote } from "@tixora/shared";
import { ApiRequestError } from "./error.ts";
import { serverApi } from "./server-api.ts";

/* The browser prices the cart through the server, which knows API_URL; the API allows no other origin.
   A server action is a public endpoint, so its input is checked first (Q-049). */
export async function quoteOnServer(eventId: string, dateId: string, lines: OrderLine[]): Promise<Quote> {
  const cart = quoteRequestSchema.safeParse({ eventId, dateId, lines });
  if (!cart.success)
    throw new ApiRequestError({ code: "VALIDATION_FAILED", message: "The cart is not valid" });
  const api = await serverApi();
  return api.quoteCart(cart.data.eventId, cart.data.dateId, cart.data.lines);
}
