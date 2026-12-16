import type { Metadata } from "next";
import { CheckoutFrame } from "@/features/checkout/checkout-frame";
import { EventSummary } from "@/features/checkout/event-summary";
import { loadCheckout, loadEvent } from "@/features/checkout/load-checkout";
import { StepHeading } from "@/features/checkout/step-heading";
import { isStep, stepTitles } from "@/features/checkout/steps";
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
  const { event, step, hold } = await loadCheckout((await params).slug, await searchParams);
  return (
    <CheckoutFrame step={step} eventHref={`/events/${event.slug}`} holdId={hold?.id ?? null}>
      <StepHeading step={step} />
      {step === "tickets" ? (
        <>
          <EventSummary event={event} />
          <TicketStep event={event} />
        </>
      ) : null}
    </CheckoutFrame>
  );
}
