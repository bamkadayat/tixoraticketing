import Stripe from "stripe";
import { ApiError } from "../../middleware/errors.ts";
import type { Payments } from "./stripe.ts";

/* Everything a Checkout session needs, read from the stored order, so a retry sends the same parameters. */
export type CheckoutOrder = {
  id: string;
  holdId: string;
  slug: string;
  title: string;
  buyerEmail: string;
  feeAmount: number;
  expiresAt: Date;
  lines: { tierName: string; unitPriceAmount: number; quantity: number }[];
};
export type CheckoutSession = { id: string; url: string; expiresAt: Date };

const nok = (name: string, amount: number, quantity: number) => ({
  price_data: { currency: "nok", unit_amount: amount, product_data: { name } },
  quantity,
});

/* B3, R-DB-12: called outside every transaction. Stripe's idempotency key comes from the order, so however
   often this runs for one order, Stripe makes one session (Q-051). Amounts are øre. */
export async function createCheckoutSession(
  { stripe, webOrigin }: Payments,
  order: CheckoutOrder,
  requestId: string | undefined,
): Promise<CheckoutSession> {
  const checkout = `${webOrigin}/events/${order.slug}/checkout`;
  try {
    const session = await stripe.checkout.sessions.create(
      {
        mode: "payment",
        line_items: [
          ...order.lines.map((l) => nok(`${order.title} – ${l.tierName}`, l.unitPriceAmount, l.quantity)),
          nok("Service fee", order.feeAmount, 1),
        ],
        customer_email: order.buyerEmail,
        client_reference_id: order.id,
        metadata: { orderId: order.id },
        expires_at: Math.floor(order.expiresAt.getTime() / 1000),
        success_url: `${checkout}?step=done&order=${order.id}`,
        cancel_url: `${checkout}?step=pay&hold=${order.holdId}`,
      },
      { idempotencyKey: `order-${order.id}-checkout` },
    );
    if (session.url === null) throw new Error("Stripe returned a Checkout session without a URL");
    return { id: session.id, url: session.url, expiresAt: new Date(session.expires_at * 1000) };
  } catch (err) {
    /* The cause is logged with the request ID; never the buyer's details or the key (R-SEC). */
    const stripeError = err instanceof Stripe.errors.StripeError ? err : undefined;
    console.error(
      JSON.stringify({
        level: "error",
        requestId,
        message: "Stripe Checkout failed",
        orderId: order.id,
        type: stripeError?.type ?? (err instanceof Error ? err.name : "unknown"),
        code: stripeError?.code,
        stripeRequestId: stripeError?.requestId,
      }),
    );
    throw new ApiError("PAYMENT_UNAVAILABLE", "Payment is not available right now. Please try again.");
  }
}
