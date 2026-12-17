import { releaseHold, type Db } from "@tixora/db";
import type Stripe from "stripe";
import type { Tx } from "../../idempotency.ts";
import { pay, type LockedOrder } from "./pay.ts";

export type SessionEvent =
  | Stripe.CheckoutSessionCompletedEvent
  | Stripe.CheckoutSessionAsyncPaymentSucceededEvent
  | Stripe.CheckoutSessionAsyncPaymentFailedEvent
  | Stripe.CheckoutSessionExpiredEvent;

export const SESSION_EVENTS = new Set<string>([
  "checkout.session.completed",
  "checkout.session.async_payment_succeeded",
  "checkout.session.async_payment_failed",
  "checkout.session.expired",
]);

/* An unpaid or abandoned session ends the order and frees its hold (Q-009). Only a pending order changes, so
   an event that arrives late or out of order does nothing. */
async function endOrder(tx: Tx, order: LockedOrder, status: "failed" | "expired"): Promise<void> {
  const ended = await tx.$executeRaw`
    UPDATE orders SET status = ${status}::order_status, updated_at = now()
    WHERE id = ${order.id} AND status = 'pending_payment'`;
  if (ended > 0) await releaseHold(tx, order.hold_id);
}

async function apply(tx: Tx, event: SessionEvent, order: LockedOrder): Promise<void> {
  const session = event.data.object;
  if (event.type === "checkout.session.async_payment_failed") return endOrder(tx, order, "failed");
  if (event.type === "checkout.session.expired") return endOrder(tx, order, "expired");
  /* A completed session paid later (a bank method) waits for async_payment_succeeded. */
  if (event.type === "checkout.session.completed" && session.payment_status !== "paid") return;
  return pay(tx, order, session);
}

/* ADR-003: the event is stored in the same transaction as its effect. A repeat finds it stored and stops; a
   failure rolls both back, so Stripe's retry runs it again. */
export async function handleSessionEvent(db: Db, event: SessionEvent): Promise<void> {
  const session = event.data.object;
  const orderId = session.metadata?.["orderId"] ?? session.client_reference_id;
  await db.$transaction(async (tx) => {
    const stored = await tx.$executeRaw`
      INSERT INTO stripe_events (id, type, order_id) VALUES (${event.id}, ${event.type}, ${orderId})
      ON CONFLICT DO NOTHING`;
    if (stored === 0 || orderId === null) return;
    const [order] = await tx.$queryRaw<LockedOrder[]>`
      SELECT id, status::text, hold_id, event_date_id, total_amount, currency::text
      FROM orders WHERE id = ${orderId} FOR UPDATE`;
    if (order === undefined) {
      console.error(
        JSON.stringify({ level: "warn", message: "Stripe event for an unknown order", eventId: event.id }),
      );
      return;
    }
    await apply(tx, event, order);
  });
}
