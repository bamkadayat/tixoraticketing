import Link from "next/link";
import { Button } from "@/components/ui/button";

/* Step 1 for an event that can't be booked: why, from `unavailableReason`, and a way back. No hold
   exists yet, so Back to event leaves without asking, like Close. */
export function NotOnSale({ reason, eventHref }: { reason: string; eventHref: string }) {
  return (
    <section aria-labelledby="not-on-sale" className="mt-8 flex flex-col items-start gap-4">
      <h2 id="not-on-sale" className="font-heading text-xl font-bold">
        Tickets aren&apos;t on sale
      </h2>
      <p className="font-semibold">{reason}</p>
      <Button asChild size="lg" className="h-12 px-6 font-heading text-base font-bold">
        <Link href={eventHref} replace>
          Back to event
        </Link>
      </Button>
    </section>
  );
}
