"use client";

import { useId, useState, type ReactNode } from "react";
import type { Event, EventDate, Hold, Quote } from "@tixora/shared";
import { CartPanel } from "@/features/checkout/cart-panel";
import { DetailsForm } from "@/features/checkout/details-form";
import { HoldCountdown } from "@/features/checkout/hold-countdown";
import type { Prefill } from "@/features/checkout/load-payment";
import { PayButton } from "@/features/checkout/pay-button";
import { PriceRows } from "@/features/checkout/price-rows";
import { useAttendee } from "@/features/checkout/use-attendee";
import { usePay } from "@/features/checkout/use-pay";
import { useRelease } from "@/features/checkout/use-release";

type PayStepProps = {
  event: Event;
  hold: Hold;
  date: EventDate;
  quote: Quote;
  prefill: Prefill;
  summary?: ReactNode;
};

/* Step 2, Details and payment (Q-021, Q-042): the event band and the details form on the left, the
   held tickets with their prices and Pay in the summary panel on the right, under the hold's countdown.
   At 0 Pay locks and the buyer goes back to step 1 (F4-AC4). */
export function PayStep({ event, hold, date, quote, prefill, summary }: PayStepProps) {
  const formId = useId();
  const form = useAttendee(prefill);
  const [terms, setTerms] = useState(false);
  const { pending, error, onPay } = usePay(hold.id);
  const { seconds, expired } = useRelease(hold, event.slug, pending);
  const count = hold.lines.reduce((n, line) => n + line.quantity, 0);

  return (
    <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
      <div className="flex min-w-0 flex-col gap-6">
        {summary}
        <DetailsForm
          id={formId}
          form={form}
          terms={terms}
          onTermsChange={setTerms}
          onPay={expired ? () => undefined : onPay}
        />
      </div>
      <CartPanel
        tiers={event.tiers}
        date={date}
        timeZone={event.timeZone}
        lines={hold.lines}
        count={count}
        title="Order summary"
        top={<HoldCountdown seconds={seconds} />}
      >
        <PriceRows quote={quote} />
        <PayButton
          form={formId}
          total={quote.total}
          terms={terms}
          pending={pending}
          locked={expired}
          error={error}
          ticketsHref={`/events/${event.slug}/checkout?step=tickets`}
        />
      </CartPanel>
    </div>
  );
}
