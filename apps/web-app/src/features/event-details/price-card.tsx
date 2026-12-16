import type { Event } from "@tixora/shared";
import { formatMoney } from "@/lib/format";
import { GetTickets } from "@/features/event-details/get-tickets";
import { priceFrom } from "@/features/event-details/price-from";
import { SaveButton } from "@/features/event-details/save-button";
import { ShareButton } from "@/features/event-details/share-button";
import { StockMeter } from "@/features/event-details/stock-meter";
import { TicketDivider } from "@/features/event-details/ticket-divider";

type PriceCardProps = { event: Event };

/* Mockup 04's price card. Mobile: row 2, directly under the hero on white (F3-AC6). From lg: the hero's
   right column, level with the back button, with space below so the dark backdrop runs past it. */
export function PriceCard({ event }: PriceCardProps) {
  const from = priceFrom(event);
  return (
    <section
      aria-label="Tickets"
      className="relative col-start-2 mt-6 flex flex-col gap-5 self-start overflow-hidden rounded-card border border-gray-200 bg-white p-6 lg:col-start-4 lg:row-start-1 lg:mt-32 lg:mb-16"
    >
      <div className="flex items-start justify-between gap-4">
        {from === null ? null : (
          <p className="flex flex-col">
            <span className="text-sm text-muted">{from.label}</span>
            {from.price.amount === 0 ? (
              <span className="font-heading text-4xl font-bold">Free</span>
            ) : (
              <span className="flex flex-wrap items-baseline gap-x-1.5">
                <span className="font-heading text-4xl font-bold">{formatMoney(from.price)}</span>
                <span className="whitespace-nowrap text-muted">/ person</span>
              </span>
            )}
          </p>
        )}
        <div className="flex shrink-0 gap-2">
          <SaveButton eventId={event.id} title={event.title} />
          <ShareButton slug={event.slug} title={event.title} />
        </div>
      </div>
      <StockMeter tiers={event.tiers} />
      <TicketDivider />
      <GetTickets event={event} />
    </section>
  );
}
