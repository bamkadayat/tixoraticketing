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

/* Room for the fixed Pay bar below lg (PayFooter), so focus never lands under it. */
const clear = "max-lg:[&_:is(input,button,a)]:scroll-mb-32";

type PayStepProps = {
  event: Event;
  hold: Hold;
  quote: Quote;
  prefill: Prefill;
  summary?: ReactNode;
  heading?: ReactNode;
};

/* Step 2, Review and pay (mockups 06b, 06c, Q-043). Its parts are items of the page's step grid
   (stepGrid), in phone order: the order summary, the heading, the event (`summary`), details form and
   payment note, then the terms and Pay. On desktop the heading spans the top, the left column sits beside
   the summary card, whose top (countdown, lines, prices) and end (terms, Pay) join into one card. At 0
   Pay locks and the buyer goes back to step 1 (F4-AC4). Below lg a focused control keeps clear of the
   fixed Pay bar. */
export function PayStep({ event, hold, quote, prefill, summary, heading }: PayStepProps) {
  const formId = useId();
  const form = useAttendee(prefill);
  const [terms, setTerms] = useState(false);
  const { pending, error, onPay } = usePay(hold.id);
  const { seconds, expired } = useRelease(hold, event.slug, pending);
  const count = hold.lines.reduce((n, line) => n + line.quantity, 0);

  return (
    <>
      <PaySummary
        tiers={event.tiers}
        hold={hold}
        quote={quote}
        count={count}
        seconds={seconds}
        className="lg:col-start-2 lg:row-start-4 lg:rounded-b-none lg:border-b-0 lg:pb-0"
      />
      <div className="lg:col-span-2 lg:row-start-3">{heading}</div>
      <div className={`flex min-w-0 flex-col gap-8 lg:col-start-1 lg:row-span-2 lg:row-start-4 ${clear}`}>
        {summary}
        <DetailsForm id={formId} form={form} terms={terms} onPay={expired ? () => undefined : onPay} />
        <PaymentNote />
      </div>
      <PayFooter
        form={formId}
        total={quote.total}
        terms={terms}
        onTermsChange={setTerms}
        pending={pending}
        locked={expired}
        error={error}
        ticketsHref={`/events/${event.slug}/checkout?step=tickets`}
        className={`self-start lg:col-start-2 lg:row-start-5 lg:-mt-6 lg:rounded-t-none lg:border-t-0 ${clear}`}
      />
    </>
  );
}
