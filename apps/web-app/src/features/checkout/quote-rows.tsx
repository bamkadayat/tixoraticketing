import { Button } from "@/components/ui/button";
import type { QuoteState } from "@/features/checkout/use-quote";
import { formatMoney } from "@/lib/format";

type QuoteRowsProps = { quote: QuoteState; onRetry: () => void };

/* Subtotal, fee and total from the API (Q-022). While a newer cart is priced the old numbers are
   hidden, so the total always matches the lines above it. */
export function QuoteRows({ quote, onRetry }: QuoteRowsProps) {
  if (quote.status === "empty") return null;
  if (quote.status === "updating") return <p className="text-muted">Updating total…</p>;
  if (quote.status === "failed") {
    return (
      <div className="flex flex-col items-start gap-2">
        <p role="alert" className="font-semibold text-danger">
          We could not work out the total.
        </p>
        <Button
          variant="outline"
          size="lg"
          onClick={onRetry}
          className="focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-blue-dark focus-visible:outline-solid"
        >
          Try again
        </Button>
      </div>
    );
  }
  const { subtotal, fee, total } = quote.quote;
  return (
    <dl className="flex flex-col gap-2">
      <div className="flex justify-between gap-4 text-muted">
        <dt>Subtotal</dt>
        <dd>{formatMoney(subtotal)}</dd>
      </div>
      <div className="flex justify-between gap-4 border-b-2 border-action pb-3 text-muted">
        <dt>Service fee</dt>
        <dd>{formatMoney(fee)}</dd>
      </div>
      <div className="flex items-baseline justify-between gap-4 pt-2">
        <dt className="text-lg font-bold">Total</dt>
        <dd className="font-heading text-3xl font-bold text-blue-dark">{formatMoney(total)}</dd>
      </div>
    </dl>
  );
}
