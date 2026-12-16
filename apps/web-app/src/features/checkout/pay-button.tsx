import { useId } from "react";
import Link from "next/link";
import type { ApiError, Money } from "@tixora/shared";
import { Button } from "@/components/ui/button";
import { formatMoney } from "@/lib/format";

type PayButtonProps = {
  form: string;
  total: Money;
  terms: boolean;
  pending: boolean;
  locked: boolean;
  error: ApiError["code"] | null;
  ticketsHref: string;
};

const messages: Partial<Record<ApiError["code"], string>> = {
  VALIDATION_FAILED: "Check your details and try again.",
  RATE_LIMITED: "Too many tries. Wait a minute, then try again.",
};
const released = (error: ApiError["code"] | null) => error === "HOLD_EXPIRED" || error === "NOT_FOUND";

/* "Pay NOK …" submits the details form. It is aria-disabled, not disabled, until the terms are accepted
   (F4-AC6), while pending (F4-AC3) and once the hold ran out (F4-AC4), so it keeps focus; the reason shows under it. Errors show inline
   above it; a hold that is gone links back to step 1. */
export function PayButton({ form, total, terms, pending, locked, error, ticketsHref }: PayButtonProps) {
  const reasonId = useId();
  const off = !terms || pending || locked;
  return (
    <div className="flex flex-col gap-2 pt-2">
      {error === null ? null : (
        <p role="alert" className="font-semibold text-danger">
          {released(error) ? (
            <>
              Your tickets were released.{" "}
              <Link href={ticketsHref} className="text-blue-dark underline">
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
      </Button>
      {terms ? null : (
        <p id={reasonId} className="text-center text-sm font-semibold">
          Accept the terms to pay
        </p>
      )}
    </div>
  );
}
