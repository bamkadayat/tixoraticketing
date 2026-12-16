import { useId } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ApiError, Money } from "@tixora/shared";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { formatMoney } from "@/lib/format";
import { cn } from "@/lib/utils";

type PayFooterProps = {
  form: string;
  total: Money;
  terms: boolean;
  onTermsChange: (accepted: boolean) => void;
  pending: boolean;
  locked: boolean;
  error: ApiError["code"] | null;
  ticketsHref: string;
  className?: string;
};

const messages: Partial<Record<ApiError["code"], string>> = {
  VALIDATION_FAILED: "Check your details and try again.",
  RATE_LIMITED: "Too many tries. Wait a minute, then try again.",
};
const released = (error: ApiError["code"] | null) => error === "HOLD_EXPIRED" || error === "NOT_FOUND";

/* The end of step 2's summary card (mockup 06b): the terms, then "Pay NOK …", which submits the details
   form. Pay is aria-disabled, not disabled, until the terms are accepted (F4-AC6), while pending
   (F4-AC3) and once the hold ran out (F4-AC4), so it keeps focus. The reason and errors show above it;
   a hold that is gone links back to step 1. */
export function PayFooter({
  form,
  total,
  terms,
  onTermsChange,
  pending,
  locked,
  error,
  ...rest
}: PayFooterProps) {
  const termsId = useId();
  const reasonId = useId();
  const off = !terms || pending || locked;
  return (
    <div className={cn("flex flex-col gap-3 rounded-card border border-gray-200 p-6", rest.className)}>
      <div className="flex items-start gap-3">
        <Checkbox
          id={termsId}
          checked={terms}
          onCheckedChange={(checked) => {
            onTermsChange(checked === true);
          }}
          className="mt-0.5 size-5"
        />
        <label htmlFor={termsId}>
          I accept the terms of purchase and understand tickets can&apos;t be refunded.
        </label>
      </div>
      {terms ? null : (
        <p id={reasonId} className="text-sm font-semibold">
          Accept the terms to pay
        </p>
      )}
      {error === null ? null : (
        <p role="alert" className="font-semibold text-danger">
          {released(error) ? (
            <>
              Your tickets were released.{" "}
              <Link href={rest.ticketsHref} className="text-blue-dark underline">
                Choose tickets again
              </Link>
            </>
          ) : (
            (messages[error] ?? "We couldn't start your payment. Try again.")
          )}
        </p>
      )}
      <Button
        type="submit"
        form={form}
        aria-disabled={off}
        aria-describedby={terms ? undefined : reasonId}
        className={`h-12 w-full font-heading text-lg font-bold ${off ? "cursor-not-allowed bg-gray-200 text-muted hover:bg-gray-200" : ""}`}
      >
        {pending ? "Paying…" : `Pay ${formatMoney(total)}`}
        {pending ? null : <ArrowRight className="size-5" aria-hidden="true" />}
      </Button>
      <p className="text-center text-sm text-muted">
        Your tickets show on the next page right after payment.
      </p>
    </div>
  );
}
