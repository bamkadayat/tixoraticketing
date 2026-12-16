import type { Metadata } from "next";
import { ChangeTickets } from "@/features/checkout/change-tickets";
import { CheckoutFrame } from "@/features/checkout/checkout-frame";
import { CheckoutSteps } from "@/features/checkout/checkout-steps";
import { DoneStep } from "@/features/checkout/done-step";
import { EventSummary } from "@/features/checkout/event-summary";
import { loadCheckout, loadEvent } from "@/features/checkout/load-checkout";
import { loadPayment } from "@/features/checkout/load-payment";
import { PayEvent } from "@/features/checkout/pay-event";
import { PayStep } from "@/features/checkout/pay-step";
import { releasedHref } from "@/features/checkout/released-cart";
import { StepHeading } from "@/features/checkout/step-heading";
import { headingOf, isStep, stepGrid, stepTitles } from "@/features/checkout/steps";
import { TicketStep } from "@/features/checkout/ticket-step";

type Props = PageProps<"/events/[slug]/checkout">;

/* A title per step (Q-042). An unknown step redirects to step 1, so it gets step 1's title. Loading the
   event here lets an unknown event keep the not-found title. */
export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const event = await loadEvent((await params).slug);
  const { step } = await searchParams;
  return { title: `${stepTitles[isStep(step) ? step : "tickets"]} – ${event.title} – Tixora` };
}

/* Steps 1 and the confirmation put the heading here; step 2 puts it in its own grid, under the order
   summary on phones (#184). The heading takes focus when the step changes. */
export default async function Page({ params, searchParams }: Props) {
  const { event, step, hold, released, order } = await loadCheckout((await params).slug, await searchParams);
  const payment = hold === null ? null : await loadPayment(event, hold);
  const heading = (
    <StepHeading
      title={headingOf(step, order)}
      confirmed={order?.status === "confirmed"}
      centred={step === "done"}
    />
  );
  return (
    <CheckoutFrame eventHref={`/events/${event.slug}`} holdId={hold?.id ?? null}>
      <div className={step === "pay" ? stepGrid : "flex flex-col gap-6"}>
        {hold === null ? null : (
          <div className="lg:col-span-2">
            <ChangeTickets holdId={hold.id} href={releasedHref(event.slug, hold)} />
          </div>
        )}
        {step === "done" ? null : (
          <div className="lg:col-span-2">
            <CheckoutSteps current={step === "pay" ? 2 : 1} />
          </div>
        )}
        {step === "pay" ? null : <div>{heading}</div>}
        {step === "tickets" ? (
          <TicketStep event={event} released={released} summary={<EventSummary event={event} />} />
        ) : null}
        {hold === null || payment === null ? null : (
          <PayStep
            event={event}
            hold={hold}
            quote={payment.quote}
            prefill={payment.prefill}
            heading={heading}
            summary={<PayEvent event={event} date={payment.date} />}
          />
        )}
        {order === null ? null : <DoneStep event={event} order={order} />}
      </div>
    </CheckoutFrame>
  );
}
