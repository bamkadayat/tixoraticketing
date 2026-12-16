/* Step 1 for an event that can't be booked: why, from `unavailableReason`. The header's Back to event
   is the way back; no hold exists yet, so it leaves without asking. */
export function NotOnSale({ reason }: { reason: string }) {
  return (
    <section aria-labelledby="not-on-sale" className="flex flex-col items-start gap-4">
      <h2 id="not-on-sale" className="font-heading text-xl font-bold">
        Tickets aren&apos;t on sale
      </h2>
      <p className="font-semibold">{reason}</p>
    </section>
  );
}
