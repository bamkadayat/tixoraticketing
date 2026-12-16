"use client";

import { useId, useState, type ReactNode } from "react";
import type { Event, Hold, Quote } from "@tixora/shared";
import { DetailsForm } from "@/features/checkout/details-form";
import type { Prefill } from "@/features/checkout/load-payment";
import { PayFooter } from "@/features/checkout/pay-footer";
import { PaySummary } from "@/features/checkout/pay-summary";
import { PaymentNote } from "@/features/checkout/payment-note";
import { useAttendee } from "@/features/checkout/use-attendee";
import { usePay } from "@/features/checkout/use-pay";
import { useRelease } from "@/features/checkout/use-release";

type PayStepProps = {
  event: Event;
  hold: Hold;
  quote: Quote;
  prefill: Prefill;
  summary?: ReactNode;
};

/* Step 2, Review and pay (mockup 06b, Q-021). Its parts are items of the page's step grid (stepGrid):
   the event (`summary`), details form and payment note on the left; the summary card on the right, its top
   (countdown, lines, prices) and its end (terms, Pay) joined into one card on desktop. At 0 Pay locks
   and the buyer goes back to step 1 (F4-AC4). */
export function PayStep({ event, hold, quote, prefill, summary }: PayStepProps) {
  const formId = useId();
  const form = useAttendee(prefill);
  const [terms, setTerms] = useState(false);
  const { pending, error, onPay } = usePay(hold.id);
  const { seconds, expired } = useRelease(hold, event.slug, pending);
  const count = hold.lines.reduce((n, line) => n + line.quantity, 0);

  return (
    <>
      <div className="flex min-w-0 flex-col gap-8 lg:col-start-1 lg:row-span-2">
        {summary}
        <DetailsForm id={formId} form={form} terms={terms} onPay={expired ? () => undefined : onPay} />
        <PaymentNote />
      </div>
      <PaySummary
        tiers={event.tiers}
        hold={hold}
        quote={quote}
        count={count}
        seconds={seconds}
        className="lg:col-start-2 lg:row-start-4 lg:rounded-b-none lg:border-b-0 lg:pb-0"
      />
      <PayFooter
        form={formId}
        total={quote.total}
        terms={terms}
        onTermsChange={setTerms}
        pending={pending}
        locked={expired}
        error={error}
        ticketsHref={`/events/${event.slug}/checkout?step=tickets`}
        className="self-start lg:col-start-2 lg:row-start-5 lg:-mt-6 lg:rounded-t-none lg:border-t-0"
      />
    </>
  );
}
