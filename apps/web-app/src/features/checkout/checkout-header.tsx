"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { Progress } from "@/components/ui/progress";
import { LeaveDialog } from "@/features/checkout/leave-dialog";
import type { CheckoutStep } from "@/features/checkout/load-checkout";

export type CheckoutHeaderProps = { step?: CheckoutStep; eventHref?: string; holdId?: string | null };

/* The slim checkout header (Q-042): logo, "Step N of 2" with a thin progress bar (none on the
   confirmation, Q-021) and Back to event. Back to event replaces this history entry; with a hold it asks
   first (Q-015), and Stay returns focus to the link. Loading, error and not-found show the logo only. */
export function CheckoutHeader({ step, eventHref, holdId = null }: CheckoutHeaderProps) {
  const router = useRouter();
  const back = useRef<HTMLAnchorElement>(null);
  const [leaving, setLeaving] = useState(false);
  const n = step === "tickets" ? 1 : step === "pay" ? 2 : null;
  const label = `Step ${String(n)} of 2`;

  return (
    <header className="border-b border-gray-200 print:hidden">
      <div className="mx-auto flex h-16 w-full max-w-[1180px] items-center justify-between gap-4 px-4 md:px-6">
        <Logo compact />
        {n === null ? null : <p className="text-sm font-semibold text-muted">{label}</p>}
        {eventHref === undefined ? null : (
          <Link
            ref={back}
            href={eventHref}
            replace
            onClick={(event) => {
              event.preventDefault();
              if (holdId === null) router.replace(eventHref);
              else setLeaving(true);
            }}
            className="inline-flex min-h-11 items-center gap-2 rounded-control px-2 font-semibold outline-none hover:underline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-blue-dark focus-visible:outline-solid"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to event
          </Link>
        )}
      </div>
      {n === null ? null : (
        <Progress
          value={n * 50}
          aria-label="Checkout progress"
          getValueLabel={() => label}
          className="h-1 rounded-none"
        />
      )}
      {holdId === null || eventHref === undefined ? null : (
        <LeaveDialog
          open={leaving}
          onOpenChange={setLeaving}
          holdId={holdId}
          eventHref={eventHref}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            back.current?.focus();
          }}
        />
      )}
    </header>
  );
}
