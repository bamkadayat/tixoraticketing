import type { Metadata } from "next";
import { CheckoutFrame } from "@/features/checkout/checkout-frame";
import { DoneStep } from "@/features/checkout/done-step";
import { EventSummary } from "@/features/checkout/event-summary";
import { loadCheckout, loadEvent } from "@/features/checkout/load-checkout";
import { loadPayment } from "@/features/checkout/load-payment";
import { PayStep } from "@/features/checkout/pay-step";
import { StepHeading } from "@/features/checkout/step-heading";
import { headingOf, isStep, stepTitles } from "@/features/checkout/steps";
import { TicketStep } from "@/features/checkout/ticket-step";

type Props = PageProps<"/events/[slug]/checkout">;

/* A title per step (Q-042). An unknown step redirects to step 1, so it gets step 1's title. Loading the
   event here lets an unknown event keep the not-found title. */
export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const event = await loadEvent((await params).slug);
  const { step } = await searchParams;
  return { title: `${stepTitles[isStep(step) ? step : "tickets"]} – ${event.title} – Tixora` };
}

export default async function Page({ params, searchParams }: Props) {
  const { event, step, hold, released, order } = await loadCheckout((await params).slug, await searchParams);
  const payment = hold === null ? null : await loadPayment(event, hold);
  return (
    <CheckoutFrame step={step} eventHref={`/events/${event.slug}`} holdId={hold?.id ?? null}>
      <StepHeading title={headingOf(step, order)} confirmed={order?.status === "confirmed"} />
      {step === "tickets" ? (
        <TicketStep event={event} released={released} summary={<EventSummary event={event} />} />
      ) : null}
      {hold === null || payment === null ? null : (
        <PayStep event={event} hold={hold} {...payment} summary={<EventSummary event={event} />} />
      )}
      {order === null ? null : <DoneStep event={event} order={order} />}
    </CheckoutFrame>
  );
}
