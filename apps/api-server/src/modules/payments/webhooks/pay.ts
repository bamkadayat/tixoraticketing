import { releaseHold } from "@tixora/db";
import type Stripe from "stripe";
import type { Tx } from "../../idempotency.ts";

export type LockedOrder = {
  id: string;
  status: string;
  hold_id: string;
  event_date_id: string;
  total_amount: number;
  currency: string;
};

/* The hold's tickets become the order's. If the hold was released (a late payment, Q-009), take the tickets
   again with ADR-002's statement, all or nothing: a sold-out line undoes the lines taken before it. */
async function secureTickets(tx: Tx, order: LockedOrder): Promise<boolean> {
  const converted = await tx.$executeRaw`
    UPDATE holds SET status = 'converted', updated_at = now() WHERE id = ${order.hold_id} AND status = 'active'`;
  if (converted > 0) return true;
  const lines = await tx.$queryRaw<{ ticket_tier_id: string; quantity: number }[]>`
    SELECT ticket_tier_id, quantity FROM order_lines WHERE order_id = ${order.id} ORDER BY ticket_tier_id`;
  await tx.$executeRaw`SAVEPOINT retake`;
  for (const line of lines) {
    const taken = await tx.$executeRaw`
      UPDATE stock SET remaining = remaining - ${line.quantity}
      WHERE event_date_id = ${order.event_date_id} AND ticket_tier_id = ${line.ticket_tier_id}
        AND remaining >= ${line.quantity}`;
    if (taken === 0) {
      await tx.$executeRaw`ROLLBACK TO SAVEPOINT retake`;
      return false;
    }
  }
  await tx.$executeRaw`UPDATE holds SET status = 'converted', updated_at = now() WHERE id = ${order.hold_id}`;
  return true;
}

/* ADR-003, ADR-004: a paid session confirms the order and queues its tickets in the same transaction (the
   outbox). An amount that doesn't match, or tickets that are gone, fail the order and queue a refund instead. */
export async function pay(tx: Tx, order: LockedOrder, session: Stripe.Checkout.Session): Promise<void> {
  if (order.status !== "pending_payment" && order.status !== "expired") return;
  const paymentIntent =
    typeof session.payment_intent === "string"
      ? session.payment_intent
      : (session.payment_intent?.id ?? null);
  const matches =
    session.amount_total === order.total_amount && session.currency === order.currency.toLowerCase();
  const confirmed = matches && (await secureTickets(tx, order));
  await tx.$executeRaw`
    UPDATE orders SET status = ${confirmed ? "confirmed" : "failed"}::order_status, updated_at = now(),
      stripe_session_id = coalesce(stripe_session_id, ${session.id}), stripe_payment_intent_id = ${paymentIntent}
    WHERE id = ${order.id}`;
  await tx.job.createMany({
    data: { type: confirmed ? "issue_tickets" : "refund_order", orderId: order.id },
    skipDuplicates: true,
  });
  /* A refunded order keeps no tickets: an amount mismatch frees the still active hold. */
  if (!confirmed) {
    await releaseHold(tx, order.hold_id);
    return;
  }
  /* The list's popularity sort counts sold tickets (B1). */
  await tx.$executeRaw`
    UPDATE events SET tickets_sold = tickets_sold + (SELECT sum(quantity) FROM order_lines WHERE order_id = ${order.id})
    WHERE id = (SELECT event_id FROM event_dates WHERE id = ${order.event_date_id})`;
}
