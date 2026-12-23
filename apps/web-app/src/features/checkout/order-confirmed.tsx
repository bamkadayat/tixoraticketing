import Link from "next/link";
import type { Event, Order } from "@tixora/shared";
import { Button } from "@/components/ui/button";
import { orderPlace } from "@/features/checkout/order-details";
import { OrderStub } from "@/features/checkout/order-stub";

type OrderConfirmedProps = { event: Event; order: Order };

/* The confirmation (mockup 07) under "Purchase confirmed!": the event, the ticket stub and the way on.
   My tickets stays on the mock until sign-in (Q-045) and no email is sent (Q-046), so this page is
   the proof of purchase. */
export function OrderConfirmed({ event, order }: OrderConfirmedProps) {
  return (
    <div className="mx-auto mt-4 flex max-w-2xl flex-col gap-8">
      <div className="flex flex-col items-center gap-1 text-center">
        <p className="text-muted">
          Keep this page: it&apos;s your proof of purchase. Your tickets will also appear in My tickets once
          you can sign in.
        </p>
        <h2 className="mt-4 font-heading text-xl font-bold">{event.title}</h2>
        <p className="text-muted">{orderPlace(event, order)}</p>
      </div>
      <OrderStub event={event} order={order} />
      <Button asChild className="h-12 w-full font-heading text-lg font-bold print:hidden">
        <Link href="/events">Continue browsing</Link>
      </Button>
    </div>
  );
}
