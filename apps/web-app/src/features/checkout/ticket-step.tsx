"use client";

import { useState } from "react";
import { MAX_TICKETS_PER_ORDER, type Event, type OrderLine } from "@tixora/shared";
import { CartPanel } from "@/features/checkout/cart-panel";
import { EveningPicker } from "@/features/checkout/evening-picker";
import { TierRow } from "@/features/checkout/tier-row";
import { useQuote } from "@/features/checkout/use-quote";
import { unavailableReason } from "@/lib/format";

type Counts = Record<string, number>;

const toLines = (counts: Counts): OrderLine[] =>
  Object.entries(counts)
    .filter(([, quantity]) => quantity > 0)
    .map(([tierId, quantity]) => ({ tierId, quantity }));

const sum = (counts: Counts) => Object.values(counts).reduce((total, n) => total + n, 0);

/* Step 1 (F4-AC2), below the event summary: an evening, tickets from several tiers, and the live
   cart. The chosen tickets stay in this component, not the URL. The first evening with tickets is
   chosen at the start; an event that is not on sale shows why instead. */
export function TicketStep({ event }: { event: Event }) {
  const [dateId, setDateId] = useState(
    () => (event.dates.find((d) => d.remaining > 0) ?? event.dates[0])?.id ?? "",
  );
  const [counts, setCounts] = useState<Counts>({});
  const { quote, request } = useQuote(event.id);
  const date = event.dates.find((d) => d.id === dateId);
  const reason = unavailableReason(event);
  if (date === undefined || reason !== null) {
    return <p className="mt-8 font-semibold">{reason ?? "Sold out"}</p>;
  }

  const count = sum(counts);
  const room = Math.min(MAX_TICKETS_PER_ORDER, date.remaining) - count;
  const update = (nextDateId: string, next: Counts) => {
    setDateId(nextDateId);
    setCounts(next);
    request(nextDateId, toLines(next));
  };
  const chooseEvening = (id: string) => {
    const remaining = event.dates.find((d) => d.id === id)?.remaining ?? 0;
    update(id, count <= remaining ? counts : {});
  };

  return (
    <div className="mt-8 grid gap-8 lg:grid-cols-[3fr_2fr]">
      <div className="flex min-w-0 flex-col gap-6">
        {event.dates.length > 1 ? (
          <EveningPicker event={event} dateId={dateId} onChange={chooseEvening} />
        ) : null}
        <p className="text-muted">Add tickets from several tiers, up to {MAX_TICKETS_PER_ORDER} per order.</p>
        <ul className="flex flex-col gap-3" aria-label="Ticket tiers">
          {event.tiers.map((tier, index) => {
            const value = counts[tier.id] ?? 0;
            const left = Math.min(tier.quantity - tier.sold, date.remaining);
            return (
              <TierRow
                key={tier.id}
                tier={tier}
                index={index}
                left={left}
                value={value}
                max={Math.min(left, value + room)}
                onChange={(n) => {
                  update(dateId, { ...counts, [tier.id]: n });
                }}
              />
            );
          })}
        </ul>
      </div>
      <CartPanel
        tiers={event.tiers}
        date={date}
        timeZone={event.timeZone}
        lines={toLines(counts)}
        count={count}
        quote={quote}
        onRetry={() => {
          request(dateId, toLines(counts));
        }}
      />
    </div>
  );
}
