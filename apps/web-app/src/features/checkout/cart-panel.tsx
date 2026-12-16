import { useId, type ReactNode } from "react";
import { ShoppingCart } from "lucide-react";
import type { EventDate, OrderLine, TicketTier } from "@tixora/shared";
import { AccentBar } from "@/features/checkout/accent-bar";
import { formatDateTime, formatMoney } from "@/lib/format";

type CartPanelProps = {
  tiers: TicketTier[];
  date: EventDate;
  timeZone: string;
  lines: OrderLine[];
  count: number;
  title: string;
  top?: ReactNode;
  children: ReactNode;
};

/* The cart (mockup 05) or order summary (mockup 06) in a tall grey panel as tall as the left column; on
   desktop its content stays in view while that column scrolls (Q-042). `top` goes above the title (the
   hold countdown); prices and the step's action are its children. */
export function CartPanel({ tiers, date, timeZone, lines, count, title, top, children }: CartPanelProps) {
  const headingId = useId();
  return (
    <section aria-labelledby={headingId} className="rounded-card bg-gray-50 p-6 md:p-8">
      <div className="flex flex-col gap-4 lg:sticky lg:top-8">
        {top}
        <h2 id={headingId} className="flex items-center gap-2 font-heading text-xl font-bold">
          <ShoppingCart className="size-5 text-action" aria-hidden="true" />
          {title}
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
        {children}
      </div>
    </section>
  );
}
