import type { Db } from "@tixora/db";
import type { CreateOrderRequest } from "@tixora/shared";
import { ApiError, notFound } from "../../middleware/errors.ts";
import { claimKey, hashOf, storeResource, type Tx } from "../idempotency.ts";
import { checkoutExpiry } from "./order-shape.ts";

type LockedHold = { live: boolean; event_date_id: string; fee_amount: number };
export const holdExpired = () => new ApiError("HOLD_EXPIRED", "Your tickets were released");

/* The row stays locked until the order commits, so the job, a read or Leave can't release it meanwhile. */
async function lockHold(tx: Tx, holdId: string): Promise<LockedHold> {
  const [hold] = await tx.$queryRaw<LockedHold[]>`
    SELECT status = 'active' AND expires_at > now() AS live, event_date_id, fee_amount
    FROM holds WHERE id = ${holdId} FOR UPDATE`;
  if (hold === undefined) throw notFound("Hold");
  if (!hold.live) throw holdExpired();
  return hold;
}

/* Q-051: paying again for the same hold with a new key gets the pending order if the buyer is the same. */
async function existingOrder(tx: Tx, { holdId, attendee }: CreateOrderRequest): Promise<string | null> {
  const order = await tx.order.findUnique({
    where: { holdId },
    select: { id: true, status: true, buyerName: true, buyerEmail: true, buyerPhone: true },
  });
  if (order === null) return null;
  const same =
    order.status === "pending_payment" &&
    order.buyerName === attendee.name &&
    order.buyerEmail === attendee.email &&
    order.buyerPhone === (attendee.phone ?? null);
  if (!same) throw new ApiError("CONFLICT", "This hold already has an order", { orderId: order.id });
  return order.id;
}

/* B3-AC2: prices come from the tiers in the database and the fee from the hold, never from the request. */
async function insertOrder(tx: Tx, { holdId, attendee }: CreateOrderRequest, hold: LockedHold) {
  const lines = await tx.$queryRaw<{ ticket_tier_id: string; quantity: number; price_amount: number }[]>`
    SELECT hl.ticket_tier_id, hl.quantity, t.price_amount
    FROM hold_lines hl JOIN ticket_tiers t ON t.id = hl.ticket_tier_id
    WHERE hl.hold_id = ${holdId}`;
  const subtotal = lines.reduce((sum, l) => sum + l.price_amount * l.quantity, 0);
  const order = await tx.order.create({
    data: {
      holdId,
      eventDateId: hold.event_date_id,
      subtotalAmount: subtotal,
      feeAmount: hold.fee_amount,
      totalAmount: subtotal + hold.fee_amount,
      buyerName: attendee.name,
      buyerEmail: attendee.email,
      buyerPhone: attendee.phone ?? null,
      lines: {
        createMany: {
          data: lines.map((l) => ({
            ticketTierId: l.ticket_tier_id,
            quantity: l.quantity,
            unitPriceAmount: l.price_amount,
          })),
        },
      },
    },
    select: { id: true, createdAt: true },
  });
  /* Q-009: the hold lasts as long as the Checkout session will. */
  await tx.hold.update({ where: { id: holdId }, data: { expiresAt: checkoutExpiry(order.createdAt) } });
  return order.id;
}

/* Step 1 (Q-003, R-DB-12): one short transaction, database only. The buyer email is stored lower-cased, like
   users' emails, so My tickets finds the order by the signed-in user's email (B6 item 8). */
export function openOrder(db: Db, input: CreateOrderRequest, key: string) {
  const request = { ...input, attendee: { ...input.attendee, email: input.attendee.email.toLowerCase() } };
  const { name, email, phone } = request.attendee;
  const hash = hashOf({ holdId: request.holdId, attendee: { name, email, phone: phone ?? null } });
  return db.$transaction(async (tx) => {
    const earlier = await claimKey(tx, "create_order", key, hash);
    if (earlier !== null) return { orderId: earlier, created: false };
    const hold = await lockHold(tx, request.holdId);
    const existing = await existingOrder(tx, request);
    const orderId = existing ?? (await insertOrder(tx, request, hold));
    await storeResource(tx, "create_order", key, orderId);
    return { orderId, created: existing === null };
  });
}
