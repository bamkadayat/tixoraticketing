"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { ApiError, Attendee } from "@tixora/shared";
import { payOrder } from "@/features/checkout/actions";

/* Pay (F4-AC3). The ref stops a second click before the pending state renders, so a double click sends
   one request. One idempotency key per attempt: a retry with the same details reuses it, changed
   details get a new one. After success the ref stays set and the push runs inside the transition, so
   Pay stays pending until the page has left. The real API's checkout URL is Stripe Checkout, on another
   origin, so the router loads it as a full page; Stripe sends the buyer back to step 3 (paid) or
   step 2 (cancelled). The mock's URL is step 3 itself (B5). */
export function usePay(holdId: string) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<ApiError["code"] | null>(null);
  const busy = useRef(false);
  const attempt = useRef({ details: "", key: "" });

  const onPay = (attendee: Attendee) => {
    if (busy.current) return;
    busy.current = true;
    const details = JSON.stringify(attendee);
    if (attempt.current.details !== details) attempt.current = { details, key: crypto.randomUUID() };
    const { key } = attempt.current;
    setError(null);
    startTransition(async () => {
      const result = await payOrder({ holdId, attendee, key }).catch(() => ({
        error: "CONFLICT" as const,
      }));
      startTransition(() => {
        if ("checkoutUrl" in result) {
          router.push(result.checkoutUrl);
          return;
        }
        busy.current = false;
        setError(result.error);
      });
    });
  };

  return { pending, error, onPay };
}
