import { releaseHold, type Db } from "@tixora/db";
import { createdOrderSchema, type CreatedOrder, type CreateOrderRequest } from "@tixora/shared";
import { createCheckoutSession, type CheckoutSession } from "../payments/checkout.ts";
import type { Payments } from "../payments/stripe.ts";
import { holdExpired, openOrder } from "./open-order.ts";
import { findOrder, toCheckout, toOrder, type OrderRow } from "./order-shape.ts";

/* Q-051: an order still without a session 5 minutes on can't get one in time; it expires and frees its hold. */
function expireIfStale(db: Db, orderId: string): Promise<boolean> {
  return db.$transaction(async (tx) => {
    const [stale] = await tx.$queryRaw<{ hold_id: string }[]>`
      UPDATE orders SET status = 'expired', updated_at = now()
      WHERE id = ${orderId} AND status = 'pending_payment' AND stripe_session_id IS NULL
        AND created_at <= now() - interval '5 minutes'
      RETURNING hold_id`;
    if (stale !== undefined) await releaseHold(tx, stale.hold_id);
    return stale !== undefined;
  });
}

/* Step 3: a concurrent request for the same order may have saved the same session first. */
const saveSession = (db: Db, row: OrderRow, session: CheckoutSession) =>
  db.$transaction([
    db.$executeRaw`
      UPDATE orders SET stripe_session_id = ${session.id}, checkout_url = ${session.url}, updated_at = now()
      WHERE id = ${row.id} AND status = 'pending_payment' AND stripe_session_id IS NULL`,
    db.$executeRaw`
      UPDATE holds SET expires_at = ${session.expiresAt}, updated_at = now()
      WHERE id = ${row.holdId} AND status = 'active'`,
  ]);

async function loadOrder(db: Db, id: string): Promise<OrderRow> {
  const row = await findOrder(db, id);
  if (row === null) throw new Error(`Order ${id} disappeared`);
  return row;
}

/* B3: the order, then its Checkout session outside any transaction (R-DB-12), then the session saved. A
   repeated request, or one after a Stripe failure, finds the order and only runs the steps still missing. */
export async function createOrder(
  db: Db,
  payments: Payments,
  request: CreateOrderRequest,
  key: string,
  requestId: string | undefined,
): Promise<{ body: CreatedOrder; created: boolean }> {
  const { orderId, created } = await openOrder(db, request, key);
  let row = await loadOrder(db, orderId);
  if (row.checkoutUrl === null) {
    if (row.status !== "pending_payment" || (await expireIfStale(db, orderId))) throw holdExpired();
    const session = await createCheckoutSession(payments, toCheckout(row), requestId);
    await saveSession(db, row, session);
    row = await loadOrder(db, orderId);
  }
  if (row.checkoutUrl === null) throw holdExpired();
  return { body: createdOrderSchema.parse({ order: toOrder(row), checkoutUrl: row.checkoutUrl }), created };
}
