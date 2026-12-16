"use client";

import { useState, type ReactNode } from "react";
import { MAX_TICKETS_PER_ORDER, type Event, type OrderLine } from "@tixora/shared";
import { CartPanel } from "@/features/checkout/cart-panel";
import { ContinueButton } from "@/features/checkout/continue-button";
import { EveningPicker } from "@/features/checkout/evening-picker";
import type { Released } from "@/features/checkout/load-checkout";
import { NotOnSale } from "@/features/checkout/not-on-sale";
import { QuoteRows } from "@/features/checkout/quote-rows";
import { ReleasedNotice } from "@/features/checkout/released-notice";
import { TierRow } from "@/features/checkout/tier-row";
import { TrustStrip } from "@/features/checkout/trust-strip";
import { useHold } from "@/features/checkout/use-hold";
import { useQuote } from "@/features/checkout/use-quote";
import { unavailableReason } from "@/lib/format";

type Counts = Record<string, number>;

const toLines = (counts: Counts): OrderLine[] =>
  Object.entries(counts)
    .filter(([, quantity]) => quantity > 0)
    .map(([tierId, quantity]) => ({ tierId, quantity }));

const tickets = (n: number) => `${String(n)} ${n === 1 ? "ticket" : "tickets"}`;
const sum = (counts: Counts) => Object.values(counts).reduce((total, n) => total + n, 0);

type TicketStepProps = { event: Event; released?: Released; summary?: ReactNode };

/* Step 1 (F4-AC2, Q-042): an evening, the event summary band, tickets from several tiers, and the live
   cart in a tall side panel. The chosen tickets stay in this component, not the URL. The first evening
   with tickets is chosen at the start, or a released hold's cart (F4-AC4); an event that is not on sale
   shows why instead. The released notice goes away once the cart changes. */
export function TicketStep({ event, released = null, summary }: TicketStepProps) {
  const cart = released?.cart ?? null;
  const [dateId, setDateId] = useState(
    () => cart?.dateId ?? (event.dates.find((d) => d.remaining > 0) ?? event.dates[0])?.id ?? "",
  );
  const [counts, setCounts] = useState<Counts>(() =>
    Object.fromEntries(cart?.lines.map((l) => [l.tierId, l.quantity]) ?? []),
  );
  const [notice, setNotice] = useState(released !== null);
  const { quote, request } = useQuote(event.id, cart?.quote);
  const lines = toLines(counts);
  const hold = useHold({ eventId: event.id, slug: event.slug, dateId, lines });
  const date = event.dates.find((d) => d.id === dateId);
  const reason = unavailableReason(event);
  if (date === undefined || reason !== null) {
    return (
      <div className="mt-8 flex flex-col gap-8">
        {summary}
        <NotOnSale reason={reason ?? "Sold out"} />
      </div>
    );
  }

  const count = sum(counts);
  const room = Math.min(MAX_TICKETS_PER_ORDER, date.remaining) - count;
  const update = (nextDateId: string, next: Counts) => {
    setDateId(nextDateId);
    setCounts(next);
    setNotice(false);
    request(nextDateId, toLines(next));
  };
  const chooseEvening = (id: string) => {
    const remaining = event.dates.find((d) => d.id === id)?.remaining ?? 0;
    update(id, count <= remaining ? counts : {});
  };

  return (
    <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
      {notice ? (
        <ReleasedNotice pending={hold.pending} onRetry={cart === null ? null : hold.onContinue} />
      ) : null}
      <div className="flex min-w-0 flex-col gap-6">
        {event.dates.length > 1 ? (
          <EveningPicker event={event} dateId={dateId} onChange={chooseEvening} />
        ) : null}
        {summary}
        <ul className="flex flex-col divide-y divide-gray-200" aria-label="Ticket tiers">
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
        lines={lines}
        count={count}
        title={`Your cart (${tickets(count)})`}
      >
        <QuoteRows
          quote={quote}
          onRetry={() => {
            request(dateId, lines);
          }}
        />
        <ContinueButton count={count} {...hold} />
        <TrustStrip />
      </CartPanel>
    </div>
  );
}
