"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

const POLL_MS = 2000;
/* The mock confirms in 2–4 s; the real API once Stripe's webhook and the worker have run (Q-001).
   After a minute something is wrong. */
const WAIT_MS = 60_000;

/* While the order waits for its payment (F4-AC7) the page asks the server again every 2 s: the order
   lives in the server process, so a refresh re-reads it through `getOrder`, and the settled order
   replaces this view. The next refresh starts 2 s after the last one finished, so they never overlap.
   After a minute polling stops; "Check again" refreshes now and polls another minute. */
export function OrderWaiting({ orderId }: { orderId: string }) {
  const router = useRouter();
  const [refreshing, startTransition] = useTransition();
  const [stopped, setStopped] = useState(false);
  /* Stays once shown, so Check again keeps its place and focus while polling resumes. */
  const [slow, setSlow] = useState(false);
  const until = useRef(0);

  useEffect(() => {
    if (refreshing || stopped) return;
    if (until.current === 0) until.current = Date.now() + WAIT_MS;
    const timer = setTimeout(() => {
      if (Date.now() >= until.current) {
        setStopped(true);
        setSlow(true);
        return;
      }
      startTransition(() => {
        router.refresh();
      });
    }, POLL_MS);
    return () => {
      clearTimeout(timer);
    };
  }, [refreshing, stopped, router]);

  const checkAgain = () => {
    until.current = Date.now() + WAIT_MS;
    setStopped(false);
    startTransition(() => {
      router.refresh();
    });
  };
  return (
    <div className="mx-auto mt-8 flex max-w-md flex-col items-center gap-4 text-center">
      <LoaderCircle className="size-12 text-blue-dark motion-safe:animate-spin" aria-hidden="true" />
      <div role="status" className="flex flex-col gap-2">
        <p className="font-semibold">Order {orderId}</p>
        <p className="text-muted">This usually takes a few seconds. Keep this page open.</p>
        {slow ? <p className="font-semibold">This is taking longer than usual.</p> : null}
      </div>
      {slow ? (
        <Button
          variant="outline"
          size="lg"
          aria-disabled={refreshing}
          onClick={refreshing ? undefined : checkAgain}
          className="h-11 px-5 font-bold"
        >
          Check again
        </Button>
      ) : null}
    </div>
  );
}
