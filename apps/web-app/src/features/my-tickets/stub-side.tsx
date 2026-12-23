import type { Ticket } from "@tixora/shared";
import { PassDialog } from "@/features/my-tickets/pass-dialog";
import { tierSummary } from "@/features/my-tickets/tier-summary";
import { orderRef } from "@/lib/format";

type StubSideProps = { orderId: string; eventTitle: string; tickets: Ticket[] };

/* The card's order side (#306): order number, ticket count and tiers, then View tickets. A line above
   it on smaller screens, beside it from `lg`. */
export function StubSide({ orderId, eventTitle, tickets }: StubSideProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 border-t border-gray-200 pt-5 text-center md:col-span-2 lg:col-span-1 lg:my-2 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
      <p className="flex flex-col">
        <span className="text-sm font-semibold tracking-widest text-muted uppercase">Order</span>{" "}
        <span className="font-heading text-2xl font-bold break-all text-blue-dark">#{orderRef(orderId)}</span>
      </p>
      <p className="flex flex-col">
        <span className="font-heading text-4xl font-bold">
          {tickets.length}
          <span className="sr-only"> {tickets.length === 1 ? "ticket" : "tickets"}:</span>
        </span>{" "}
        <span className="text-lg">{tierSummary(tickets)}</span>
      </p>
      <PassDialog eventTitle={eventTitle} tickets={tickets} />
    </div>
  );
}
