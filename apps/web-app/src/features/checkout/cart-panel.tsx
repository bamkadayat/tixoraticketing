import { useId, type ReactNode } from "react";
import { ShoppingCart } from "lucide-react";
import type { EventDate, OrderLine, TicketTier } from "@tixora/shared";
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
  children: ReactNode;
};

const tickets = (n: number) => `${String(n)} ${n === 1 ? "ticket" : "tickets"}`;

/* The live cart (mockup 05) in a tall grey panel as tall as the tiers column; on desktop its content
   stays in view while the tiers scroll (Q-042). Continue and the trust strip are its children. */
export function CartPanel({ tiers, date, timeZone, lines, count, quote, onRetry, children }: CartPanelProps) {
  const headingId = useId();
  return (
    <section aria-labelledby={headingId} className="rounded-card bg-gray-50 p-6 md:p-8">
      <div className="flex flex-col gap-4 lg:sticky lg:top-8">
        <h2 id={headingId} className="flex items-center gap-2 font-heading text-xl font-bold">
          <ShoppingCart className="size-5 text-action" aria-hidden="true" />
          Your cart ({tickets(count)})
        </h2>
        <p className="text-sm text-muted">{formatDateTime(date.startsAt, timeZone)}</p>
        {count === 0 ? (
          <p className="text-muted">No tickets yet</p>
        ) : (
          <ul className="flex flex-col gap-2 text-sm">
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
        )}
        <QuoteRows quote={quote} onRetry={onRetry} />
        {children}
      </div>
    </section>
  );
}
