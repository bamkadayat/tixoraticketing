"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import type { Hold } from "@tixora/shared";
import { releaseHold } from "@/features/checkout/actions";
import { releasedHref } from "@/features/checkout/released-cart";
import { useCountdown } from "@/features/checkout/use-countdown";

/* The hold's countdown (F4-AC4). At 0 Pay locks, the hold is released once (a failure changes nothing:
   it has expired anyway) and step 1 replaces this step with the cart in the URL, so Retry can hold it
   again. While Pay is pending nothing happens: the order may already own the tickets. */
export function useRelease(hold: Hold, slug: string, paying: boolean) {
  const router = useRouter();
  const seconds = useCountdown(hold.expiresAt);
  const expired = seconds === 0;
  const released = useRef(false);

  useEffect(() => {
    if (!expired || paying || released.current) return;
    released.current = true;
    void releaseHold(hold.id)
      .catch(() => undefined)
      .then(() => {
        router.replace(releasedHref(slug, hold));
      });
  }, [expired, paying, hold, slug, router]);

  return { seconds, expired };
}
