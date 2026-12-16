import Link from "next/link";
import { Ticket } from "lucide-react";
import type { Event, Order } from "@tixora/shared";
import { Button } from "@/components/ui/button";
import { orderPlace } from "@/features/checkout/order-details";
import { OrderStub } from "@/features/checkout/order-stub";

type OrderConfirmedProps = { event: Event; order: Order };

/* The confirmation (mockup 07) under "Purchase confirmed!": the event, the ticket stub and the way on.
   Order carries no buyer email, so the line points to My tickets instead. */
export function OrderConfirmed({ event, order }: OrderConfirmedProps) {
  return (
    <div className="mx-auto mt-4 flex max-w-2xl flex-col gap-8">
      <div className="flex flex-col items-center gap-1 text-center">
        <p className="text-muted">Your tickets are ready in My tickets.</p>
        <h2 className="mt-4 font-heading text-xl font-bold">{event.title}</h2>
        <p className="text-muted">{orderPlace(event, order)}</p>
      </div>
      <OrderStub event={event} order={order} />
      <div className="grid gap-4 sm:grid-cols-2 print:hidden">
        <Button asChild className="h-12 font-heading text-lg font-bold">
          <Link href="/events">Continue browsing</Link>
        </Button>
        <Button
          asChild
          className="h-12 bg-blue-dark font-heading text-lg font-bold text-white hover:bg-blue-dark/85"
        >
          <Link href="/tickets">
            <Ticket className="size-5" aria-hidden="true" />
            View my tickets
          </Link>
        </Button>
      </div>
    </div>
  );
}
