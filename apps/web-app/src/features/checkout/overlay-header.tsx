import type { ReactNode } from "react";
import { Dialog as DialogPrimitive } from "radix-ui";
import { Progress } from "@/components/ui/progress";
import type { CheckoutStep } from "@/features/checkout/load-checkout";

type OverlayHeaderProps = { step: CheckoutStep; close: ReactNode };

const steps = { tickets: { n: 1, title: "Select tickets" }, pay: { n: 2, title: "Review and pay" } };

/* "Step N of 2" with a progress bar (Q-021). The confirmation has no counter; its heading arrives with
   the confirmation (#153), so until then the dialog keeps a visually hidden name. */
export function OverlayHeader({ step, close }: OverlayHeaderProps) {
  if (step === "done") {
    return (
      <div className="flex justify-end">
        <DialogPrimitive.Title asChild>
          <h1 className="sr-only">Order confirmation</h1>
        </DialogPrimitive.Title>
        {close}
      </div>
    );
  }
  const { n, title } = steps[step];
  const label = `Step ${String(n)} of 2`;
  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm font-semibold text-muted">{label}</p>
        <div className="flex items-center gap-4">
          <DialogPrimitive.Title asChild>
            <h1 className="font-heading text-lg font-bold">{title}</h1>
          </DialogPrimitive.Title>
          {close}
        </div>
      </div>
      <Progress
        value={n * 50}
        aria-label="Checkout progress"
        getValueLabel={() => label}
        className="mt-4 h-2"
      />
    </div>
  );
}
