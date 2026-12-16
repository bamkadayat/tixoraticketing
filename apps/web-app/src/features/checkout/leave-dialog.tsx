"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { releaseHold } from "@/features/checkout/actions";

type LeaveDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  holdId: string;
  href: string;
  title?: string;
  action?: string;
  onCloseAutoFocus: (event: Event) => void;
};

/* Q-015 (default): leaving with a hold asks first, then releases the tickets and goes to `href`. Back to
   event and Change tickets both ask here, with their own title and action. Stay comes first, so it gets
   focus; a click outside does nothing. Errors show here, next to the button that failed. */
export function LeaveDialog({
  open,
  onOpenChange,
  holdId,
  href,
  title = "Leave checkout?",
  action = "Leave and release tickets",
  onCloseAutoFocus,
}: LeaveDialogProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [failed, setFailed] = useState(false);

  const leave = () => {
    setFailed(false);
    startTransition(async () => {
      try {
        await releaseHold(holdId);
        router.replace(href);
      } catch {
        setFailed(true);
      }
    });
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!pending) onOpenChange(next);
      }}
    >
      <DialogContent
        role="alertdialog"
        showCloseButton={false}
        onCloseAutoFocus={onCloseAutoFocus}
        onPointerDownOutside={(event) => {
          event.preventDefault();
        }}
        className="gap-6 rounded-dialog p-6 sm:max-w-md"
      >
        <div className="flex flex-col gap-2">
          <DialogTitle className="text-xl font-bold">{title}</DialogTitle>
          <DialogDescription className="text-base text-primary">
            Your tickets will be released.
          </DialogDescription>
        </div>
        {failed ? (
          <p role="alert" className="font-semibold text-danger">
            We could not release your tickets. Try again.
          </p>
        ) : null}
        <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
          <Button
            variant="outline"
            size="lg"
            disabled={pending}
            onClick={() => {
              onOpenChange(false);
            }}
          >
            Stay
          </Button>
          <Button size="lg" disabled={pending} onClick={leave}>
            {pending ? "Releasing tickets…" : action}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
