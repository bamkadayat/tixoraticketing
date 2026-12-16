import { useId } from "react";
import { ArrowRight } from "lucide-react";
import type { ApiError } from "@tixora/shared";
import { Button } from "@/components/ui/button";

type ContinueButtonProps = {
  count: number;
  pending: boolean;
  error: ApiError["code"] | null;
  onContinue: () => void;
};

const messages: Partial<Record<ApiError["code"], string>> = {
  SOLD_OUT: "Some of these tickets just sold out. Change your tickets and try again.",
  RATE_LIMITED: "Too many tries. Wait a minute, then try again.",
};

const tickets = (n: number) => `${String(n)} ${n === 1 ? "ticket" : "tickets"}`;

/* Continue creates the hold (F4-AC3). It is aria-disabled, not disabled, at 0 tickets and while
   pending, so it keeps focus. Errors show inline above it, next to the button. */
export function ContinueButton({ count, pending, error, onContinue }: ContinueButtonProps) {
  const hintId = useId();
  const off = count === 0 || pending;
  return (
    <div className="flex flex-col gap-2 pt-2">
      {error === null ? null : (
        <p role="alert" className="font-semibold text-danger">
          {messages[error] ?? "We couldn't hold your tickets. Try again."}
        </p>
      )}
      <Button
        aria-disabled={off}
        aria-describedby={count === 0 ? hintId : undefined}
        onClick={off ? undefined : onContinue}
        className={`h-12 w-full font-heading text-lg font-bold ${off ? "cursor-not-allowed bg-gray-200 text-muted hover:bg-gray-200" : ""}`}
      >
        {pending ? "Holding tickets…" : count === 0 ? "Continue" : `Continue with ${tickets(count)}`}
        <ArrowRight className="size-5" aria-hidden="true" />
      </Button>
      {count === 0 ? (
        <p id={hintId} className="text-center text-sm font-semibold">
          Choose at least one ticket
        </p>
      ) : null}
    </div>
  );
}
