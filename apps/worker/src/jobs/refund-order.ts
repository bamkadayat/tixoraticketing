import type { Db } from "@tixora/db";
import type Stripe from "stripe";
import { JobError } from "./job-error.ts";

/* B4-AC5, Q-009: a paid order that couldn't get its tickets is refunded in full. The Stripe call runs outside
   any transaction (R-DB-12) with a key from the order, so a retry, also after a crash before "done", refunds
   once. */
export async function refundOrder(
  db: Db,
  stripe: Stripe,
  job: { id: string; order_id: string },
): Promise<void> {
  const order = await db.order.findUnique({
    where: { id: job.order_id },
    select: { status: true, stripePaymentIntentId: true },
  });
  if (order?.status !== "failed") throw new JobError("Only a failed order is refunded");
  if (order.stripePaymentIntentId === null) throw new JobError("The order has no payment to refund");
  await stripe.refunds.create(
    { payment_intent: order.stripePaymentIntentId },
    { idempotencyKey: `order-${job.order_id}-refund` },
  );
  await db.$executeRaw`UPDATE jobs SET status = 'done', updated_at = now() WHERE id = ${job.id}`;
}
