import { useId } from "react";
import type { Hold, Quote, TicketTier } from "@tixora/shared";
import { AccentBar } from "@/features/checkout/accent-bar";
import { HoldCountdown } from "@/features/checkout/hold-countdown";
import { PriceRows } from "@/features/checkout/price-rows";
import { formatMoney } from "@/lib/format";
import { cn } from "@/lib/utils";

type PaySummaryProps = {
  tiers: TicketTier[];
  hold: Hold;
  quote: Quote;
  count: number;
  seconds: number | null;
  className?: string;
};

/* The top of step 2's summary card (mockup 06b): the hold's countdown, the held lines with their prices,
   the fee and the total. The terms and Pay close the card below it (PayFooter). */
export function PaySummary({ tiers, hold, quote, count, seconds, className }: PaySummaryProps) {
  const headingId = useId();
  return (
    <section
      aria-labelledby={headingId}
      className={cn("flex flex-col gap-4 rounded-card border border-gray-200 p-6", className)}
    >
      <HoldCountdown seconds={seconds} />
      <h2 id={headingId} className="font-heading text-xl font-bold">
        Order summary
      </h2>
      <ul className="flex flex-col gap-2 border-b border-gray-200 pb-4">
        {hold.lines.map((line) => {
          const index = tiers.findIndex((t) => t.id === line.tierId);
          const tier = tiers[index];
          if (tier === undefined) return null;
          return (
            <li key={line.tierId} className="flex gap-3">
              <AccentBar index={index} />
              <span className="flex-1">
                {line.quantity} × {tier.name}
              </span>
              <span className="font-bold">
                {formatMoney({ ...tier.price, amount: tier.price.amount * line.quantity })}
              </span>
            </li>
          );
        })}
      </ul>
      <div>
        <PriceRows quote={quote} feeNote="Covers payment and ticket delivery" />
        <p className="mt-1 text-right text-sm text-muted">
          All fees included · {count} {count === 1 ? "ticket" : "tickets"}
        </p>
      </div>
    </section>
  );
}
