"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { ApiError, OrderLine } from "@tixora/shared";
import { holdTickets } from "@/features/checkout/actions";

type Cart = { eventId: string; slug: string; dateId: string; lines: OrderLine[] };

/* Continue (F4-AC3). The ref stops a second click before the pending state renders, so a double click
   sends one request. One idempotency key per cart: a retry of the same cart reuses it, any change makes
   a new one. A failed call, also a lost connection, shows inline and keeps the cart. On success the
   push runs inside the transition, so Continue stays pending until step 2 has loaded. */
export function useHold({ eventId, slug, dateId, lines }: Cart) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<ApiError["code"] | null>(null);
  const busy = useRef(false);
  const attempt = useRef({ cart: "", key: "" });

  const onContinue = () => {
    if (busy.current) return;
    busy.current = true;
    const cart = JSON.stringify({ dateId, lines });
    if (attempt.current.cart !== cart) attempt.current = { cart, key: crypto.randomUUID() };
    const { key } = attempt.current;
    setError(null);
    startTransition(async () => {
      const result = await holdTickets({ eventId, dateId, lines, key }).catch(() => ({
        error: "CONFLICT" as const,
      }));
      busy.current = false;
      startTransition(() => {
        if ("holdId" in result) {
          router.push(`/events/${slug}/checkout?step=pay&hold=${encodeURIComponent(result.holdId)}`);
          return;
        }
        setError(result.error);
        /* Fresh "N left" from the server; the chosen tickets stay. */
        if (result.error === "SOLD_OUT") router.refresh();
      });
    });
  };

  return { pending, error, onContinue };
}
