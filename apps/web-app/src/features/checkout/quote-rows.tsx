import type { Money, Quote } from "@tixora/shared";
import { Button } from "@/components/ui/button";
import type { QuoteState } from "@/features/checkout/use-quote";
import { formatMoney } from "@/lib/format";

type QuoteRowsProps = { quote: QuoteState; onRetry: () => void };

/* Subtotal, fee and total from the API (Q-022). While a newer cart is priced the old numbers give way
   to "…", so the total always matches the lines above it; the rows stay, so the card keeps its height. */
export function QuoteRows({ quote, onRetry }: QuoteRowsProps) {
  if (quote.status === "empty") return null;
  if (quote.status === "failed") {
    return (
      <div className="flex flex-col items-start gap-2">
        <p role="alert" className="font-semibold text-danger">
          We could not work out the total.
        </p>
        <Button variant="outline" size="lg" onClick={onRetry}>
          Try again
        </Button>
      </div>
    );
  }
  const ready = quote.status === "ready" ? quote.quote : null;
  const updating = ready === null;
  const show = (pick: (q: Quote) => Money) => (ready === null ? "…" : formatMoney(pick(ready)));
  return (
    <dl aria-busy={updating} className="flex flex-col gap-2 text-sm">
      <div className="flex justify-between gap-4 text-muted">
        <dt>Subtotal</dt>
        <dd>{show((q) => q.subtotal)}</dd>
      </div>
      <div className="flex justify-between gap-4 border-b border-gray-200 pb-3 text-muted">
        <dt>Service fee</dt>
        <dd>{show((q) => q.fee)}</dd>
      </div>
      <div className="flex items-baseline justify-between gap-4 pt-2">
        <dt className="text-base font-bold">Total</dt>
        <dd className="font-heading text-3xl font-bold text-blue-dark">
          {updating ? <span className="sr-only">Updating total</span> : null}
          {show((q) => q.total)}
        </dd>
      </div>
    </dl>
  );
}
