import { Button } from "@/components/ui/button";
import { PriceRows } from "@/features/checkout/price-rows";
import type { QuoteState } from "@/features/checkout/use-quote";

type QuoteRowsProps = { quote: QuoteState; onRetry: () => void };

/* The live cart's prices on step 1: nothing before the first ticket, a retry when pricing failed. */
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
  return <PriceRows quote={quote.status === "ready" ? quote.quote : null} />;
}
