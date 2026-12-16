"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { Dialog as DialogPrimitive } from "radix-ui";
import { LeaveDialog } from "@/features/checkout/leave-dialog";
import type { CheckoutStep } from "@/features/checkout/load-checkout";
import { OverlayHeader } from "@/features/checkout/overlay-header";

type CheckoutOverlayProps = {
  eventHref: string;
  step: CheckoutStep;
  holdId: string | null;
  children?: ReactNode;
};

/* The focused overlay on a dimmed backdrop (Q-021). It is not portaled, so the server renders it and a
   refresh or shared link shows it at once; Radix adds the focus trap, Escape and hides the page behind
   (F4-AC5). Escape or Close goes back to the event page, replacing this history entry; with a hold it
   asks first (Q-015). A click on the backdrop does nothing, so a stray click can't end checkout. */
export function CheckoutOverlay({ eventHref, step, holdId, children }: CheckoutOverlayProps) {
  const router = useRouter();
  const [leaving, setLeaving] = useState(false);
  const leave = () => {
    if (holdId === null) router.replace(eventHref);
    else setLeaving(true);
  };
  const preventDefault = (event: Event) => {
    event.preventDefault();
  };

  const close = (
    <Link
      href={eventHref}
      replace
      aria-label="Close checkout"
      onClick={(event) => {
        event.preventDefault();
        leave();
      }}
      className="grid size-11 shrink-0 place-items-center rounded-control bg-gray-50 outline-none hover:bg-gray-200 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-blue-dark focus-visible:outline-solid"
    >
      <X className="size-5" aria-hidden="true" />
    </Link>
  );

  return (
    <DialogPrimitive.Root
      open
      onOpenChange={(open) => {
        if (!open) leave();
      }}
    >
      <DialogPrimitive.Overlay className="fixed inset-0 z-40 grid items-start justify-items-center overflow-y-auto bg-primary px-4 py-10 md:py-16">
        <DialogPrimitive.Content
          aria-describedby={undefined}
          onPointerDownOutside={preventDefault}
          className="w-full max-w-[960px] rounded-dialog bg-white p-6 outline-none md:p-10"
        >
          <OverlayHeader step={step} close={close} />
          {children}
          {holdId === null ? null : (
            <LeaveDialog open={leaving} onOpenChange={setLeaving} holdId={holdId} eventHref={eventHref} />
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Overlay>
    </DialogPrimitive.Root>
  );
}
