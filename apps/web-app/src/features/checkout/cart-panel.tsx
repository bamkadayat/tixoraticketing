import { useId } from "react";
import { ShoppingCart } from "lucide-react";
import type { EventDate, OrderLine, TicketTier } from "@tixora/shared";
import { Button } from "@/components/ui/button";
import { AccentBar } from "@/features/checkout/accent-bar";
import { QuoteRows } from "@/features/checkout/quote-rows";
import type { QuoteState } from "@/features/checkout/use-quote";
import { formatDateTime, formatMoney } from "@/lib/format";

type CartPanelProps = {
  tiers: TicketTier[];
  date: EventDate;
  timeZone: string;
  lines: OrderLine[];
  count: number;
  quote: QuoteState;
  onRetry: () => void;
};

const tickets = (n: number) => `${String(n)} ${n === 1 ? "ticket" : "tickets"}`;

/* The live cart (mockup 05). Continue stays aria-disabled until holds arrive (#157): it keeps focus and
   has no handler. At 0 tickets the visible hint says why. */
export function CartPanel({ tiers, date, timeZone, lines, count, quote, onRetry }: CartPanelProps) {
  const hintId = useId();
  return (
    <section aria-labelledby={`${hintId}-cart`} className="flex flex-col gap-4 rounded-card bg-gray-50 p-6">
      <h2 id={`${hintId}-cart`} className="flex items-center gap-2 font-heading text-xl font-bold">
        <ShoppingCart className="size-5 text-action" aria-hidden="true" />
        Your cart ({tickets(count)})
      </h2>
      {count === 0 ? (
        <p className="text-muted">No tickets yet</p>
      ) : (
        <>
          <p className="text-muted">{formatDateTime(date.startsAt, timeZone)}</p>
          <ul className="flex flex-col gap-2">
            {lines.map((line) => {
              const index = tiers.findIndex((t) => t.id === line.tierId);
              const tier = tiers[index];
              if (tier === undefined) return null;
              const amount = { ...tier.price, amount: tier.price.amount * line.quantity };
              return (
                <li key={line.tierId} className="flex gap-3">
                  <AccentBar index={index} />
                  <span className="flex-1">
                    {line.quantity} × {tier.name}
                  </span>
                  <span className="font-bold">{formatMoney(amount)}</span>
                </li>
              );
            })}
          </ul>
        </>
      )}
      <QuoteRows quote={quote} onRetry={onRetry} />
      <div className="mt-auto flex flex-col gap-2 pt-4">
        <Button
          aria-disabled="true"
          aria-describedby={count === 0 ? hintId : undefined}
          className="h-12 w-full cursor-not-allowed bg-gray-200 font-heading text-lg font-bold text-muted hover:bg-gray-200 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-blue-dark focus-visible:outline-solid"
        >
          {count === 0 ? "Continue" : `Continue with ${tickets(count)}`}
        </Button>
        {count === 0 ? (
          <p id={hintId} className="text-center text-sm font-semibold">
            Choose at least one ticket
          </p>
        ) : null}
      </div>
    </section>
  );
}
