import type { Db } from "@tixora/db";
import type { RequestHandler } from "express";
import type Stripe from "stripe";
import { ApiError } from "../../../middleware/errors.ts";
import type { Payments } from "../stripe.ts";
import { handleSessionEvent, SESSION_EVENTS, type SessionEvent } from "./handle-event.ts";

/* ADR-003: nothing happens before the signature over the raw body is verified. Stripe needs only a fast 2xx;
   the handlers are short database writes, and tickets are issued by the worker. */
export function stripeWebhook(db: Db, { stripe, webhookSecret }: Payments): RequestHandler {
  return async (req, res) => {
    let event: Stripe.Event;
    try {
      event = stripe.webhooks.constructEvent(
        req.body as Buffer,
        req.get("Stripe-Signature") ?? "",
        webhookSecret,
      );
    } catch {
      throw new ApiError("VALIDATION_FAILED", "The Stripe signature is missing or not valid");
    }
    if (SESSION_EVENTS.has(event.type)) await handleSessionEvent(db, event as SessionEvent);
    res.json({ received: true });
  };
}
