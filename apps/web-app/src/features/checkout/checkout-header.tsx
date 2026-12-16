"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { LeaveDialog } from "@/features/checkout/leave-dialog";

export type CheckoutHeaderProps = { eventHref?: string; holdId?: string | null };

/* The slim checkout header (Q-042): the logo and Back to event; the steps show in the page. Back to
   event replaces this history entry; with a hold it asks first (Q-015), and Stay returns focus to the
   link. Loading, error and not-found show the logo only. */
export function CheckoutHeader({ eventHref, holdId = null }: CheckoutHeaderProps) {
  const router = useRouter();
  const back = useRef<HTMLAnchorElement>(null);
  const [leaving, setLeaving] = useState(false);

  return (
    <header className="border-b border-gray-200 print:hidden">
      <div className="mx-auto flex h-16 w-full max-w-[1180px] items-center justify-between gap-4 px-4 md:px-6">
        <Logo compact />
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
      {holdId === null || eventHref === undefined ? null : (
        <LeaveDialog
          open={leaving}
          onOpenChange={setLeaving}
          holdId={holdId}
          href={eventHref}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            back.current?.focus();
          }}
        />
      )}
    </header>
  );
}
