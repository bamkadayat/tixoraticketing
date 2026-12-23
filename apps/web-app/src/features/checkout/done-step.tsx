import type { Event, Order } from "@tixora/shared";
import { OrderConfirmed } from "@/features/checkout/order-confirmed";
import { orderRef } from "@/features/checkout/order-details";
import { OrderFailed } from "@/features/checkout/order-failed";
import { OrderWaiting } from "@/features/checkout/order-waiting";

type DoneStepProps = { event: Event; order: Order };

/* The confirmation step under its h1 (F4-AC7, Q-001): waiting while the payment is not confirmed yet
   (`paid` is still waiting for the confirmation), the reason and a retry when it failed or expired,
   the ticket stub once confirmed. */
export function DoneStep({ event, order }: DoneStepProps) {
  if (order.status === "confirmed") return <OrderConfirmed event={event} order={order} />;
  if (order.status === "failed" || order.status === "expired") {
    return <OrderFailed slug={event.slug} order={order} />;
  }
  return <OrderWaiting orderId={orderRef(order.id)} />;
}
