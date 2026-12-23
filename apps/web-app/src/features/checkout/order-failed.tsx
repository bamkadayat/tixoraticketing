"use client";

import Link from "next/link";
import type { ApiError, Order, OrderStatus } from "@tixora/shared";
import { Button } from "@/components/ui/button";
import { orderRef } from "@/features/checkout/order-details";
import { useHold } from "@/features/checkout/use-hold";

type OrderFailedProps = { slug: string; order: Order };

/* Order has no failure reason, so the status gives it. */
const reasons: Partial<Record<OrderStatus, string>> = {
  failed: "Your payment didn't go through, and your tickets were released.",
  expired: "The payment wasn't completed in time, so your tickets were released.",
};
const messages: Partial<Record<ApiError["code"], string>> = {
  SOLD_OUT: "Some of these tickets sold out in the meantime. Choose different tickets.",
  RATE_LIMITED: "Too many tries. Wait a minute, then try again.",
};

/* A failed or expired order (F4-AC7). Its hold is gone, so Try again holds the same tickets again
   (one idempotency key per attempt, F4-AC3) and goes straight to step 2. Errors show inline. */
export function OrderFailed({ slug, order }: OrderFailedProps) {
  const { eventId, dateId, lines } = order;
  const { pending, error, onContinue } = useHold({ eventId, slug, dateId, lines });
  return (
    <div className="mx-auto mt-8 flex max-w-md flex-col items-center gap-6 text-center">
      <div className="w-full rounded-card bg-danger-soft px-6 py-5 text-danger">
        <p className="font-semibold">{reasons[order.status]}</p>
        <p className="mt-1">Order {orderRef(order.id)}</p>
      </div>
      {error === null ? null : (
        <p role="alert" className="font-semibold text-danger">
          {messages[error] ?? "We couldn't hold your tickets. Try again."}
        </p>
      )}
      <Button
        aria-disabled={pending}
        onClick={pending ? undefined : onContinue}
        className={`h-12 w-full font-heading text-lg font-bold ${pending ? "cursor-not-allowed bg-gray-200 text-muted hover:bg-gray-200" : ""}`}
      >
        {pending ? "Holding tickets…" : "Try again"}
      </Button>
      <Link
        href={`/events/${slug}/checkout?step=tickets`}
        className="rounded-control font-semibold text-blue-dark underline outline-none focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-blue-dark focus-visible:outline-solid"
      >
        Choose different tickets
      </Link>
    </div>
  );
}
