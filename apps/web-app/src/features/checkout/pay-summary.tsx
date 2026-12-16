"use client";

import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";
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
   the fee and the total. The terms and Pay close the card below it (PayFooter). Below lg (mockup 06c)
   it sits above the heading as a disclosure: "Order summary" and the total on a button that starts
   collapsed, the lines and prices under it when open, then the countdown, always visible. */
export function PaySummary({ tiers, hold, quote, count, seconds, className }: PaySummaryProps) {
  const headingId = useId();
  const detailsId = useId();
  const [open, setOpen] = useState(false);
  return (
    <section
      aria-labelledby={headingId}
      className={cn("flex flex-col gap-4 lg:rounded-card lg:border lg:border-gray-200 lg:p-6", className)}
    >
      <div className="max-lg:order-1">
        <HoldCountdown seconds={seconds} />
      </div>
      <h2 className="font-heading text-xl font-bold max-lg:order-first lg:hidden">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={detailsId}
          onClick={() => {
            setOpen(!open);
          }}
          className="flex min-h-12 w-full items-center gap-2 rounded-card bg-gray-50 px-4 text-left text-base outline-none focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-blue-dark focus-visible:outline-solid"
        >
          Order summary
          <ChevronDown className={cn("size-4", open && "rotate-180")} aria-hidden="true" />
          <span className="ml-auto text-lg text-blue-dark">{formatMoney(quote.total)}</span>
        </button>
      </h2>
      <h2 id={headingId} className="font-heading text-xl font-bold max-lg:hidden">
        Order summary
      </h2>
      <div id={detailsId} className={cn("flex flex-col gap-4", !open && "max-lg:hidden")}>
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
      </div>
    </section>
  );
}
