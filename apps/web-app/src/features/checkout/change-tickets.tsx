"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { LeaveDialog } from "@/features/checkout/leave-dialog";

type ChangeTicketsProps = { holdId: string; href: string };

/* Back to step 1 from step 2 (mockup 06b). The tickets are held, so it asks first like Back to event
   (Q-015); confirming releases the hold and opens step 1 with the same cart and the released notice
   (`href`), where Retry holds them again. Stay returns focus to the link. */
export function ChangeTickets({ holdId, href }: ChangeTicketsProps) {
  const link = useRef<HTMLAnchorElement>(null);
  const [open, setOpen] = useState(false);
  return (
    <>
      <Link
        ref={link}
        href={href}
        replace
        onClick={(event) => {
          event.preventDefault();
          setOpen(true);
        }}
        className="inline-flex min-h-11 items-center gap-1 self-start rounded-control pr-2 font-semibold text-blue-dark outline-none hover:underline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-blue-dark focus-visible:outline-solid"
      >
        <ChevronLeft className="size-5" aria-hidden="true" />
        Change tickets
      </Link>
      <LeaveDialog
        open={open}
        onOpenChange={setOpen}
        holdId={holdId}
        href={href}
        title="Change tickets?"
        action="Release and change tickets"
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          link.current?.focus();
        }}
      />
    </>
  );
}
