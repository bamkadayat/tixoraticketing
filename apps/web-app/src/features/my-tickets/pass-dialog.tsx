"use client";

import { useState } from "react";
import { XIcon } from "lucide-react";
import type { Ticket } from "@tixora/shared";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { PassNav } from "@/features/my-tickets/pass-nav";
import { TicketPass } from "@/features/my-tickets/ticket-pass";

type PassDialogProps = { eventTitle: string; tickets: Ticket[] };

/* View tickets opens the order's passes (F5-AC3): full screen on phones, a card from `sm` up. The
   dialog traps focus, Escape closes it and focus returns to View tickets. Its own 44px Close replaces
   the dialog's 28px one (requested in the PR). Opens on the first ticket each time. */
export function PassDialog({ eventTitle, tickets }: PassDialogProps) {
  const [index, setIndex] = useState(0);
  const ticket = tickets[index];
  return (
    <Dialog
      onOpenChange={(open) => {
        if (open) setIndex(0);
      }}
    >
      <DialogTrigger asChild>
        <Button className="h-11 rounded-control bg-blue-dark px-5 text-base font-semibold text-white hover:bg-blue-dark/85">
          View tickets<span className="sr-only">: {eventTitle}</span>
        </Button>
      </DialogTrigger>
      <DialogContent
        showCloseButton={false}
        className="flex flex-col gap-5 overflow-y-auto rounded-dialog p-6 sm:max-w-md max-sm:inset-0 max-sm:h-dvh max-sm:max-w-none max-sm:translate-x-0 max-sm:translate-y-0 max-sm:rounded-none"
      >
        <div className="flex items-start justify-between gap-4">
          <DialogTitle className="pt-2 text-2xl leading-tight font-bold">{eventTitle}</DialogTitle>
          <DialogClose asChild>
            <Button variant="ghost" aria-label="Close" className="size-11 shrink-0 rounded-control">
              <XIcon className="size-5" aria-hidden="true" />
            </Button>
          </DialogClose>
        </div>
        <DialogDescription className="text-base text-muted">
          Turn your screen brightness up so the door staff can scan the code.
        </DialogDescription>
        {ticket === undefined ? null : <TicketPass ticket={ticket} />}
        <PassNav index={index} count={tickets.length} onChange={setIndex} />
      </DialogContent>
    </Dialog>
  );
}
