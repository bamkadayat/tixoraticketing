import type { Ticket } from "@tixora/shared";
import { PassDialog } from "@/features/my-tickets/pass-dialog";
import { tierSummary } from "@/features/my-tickets/tier-summary";

type StubSideProps = { orderId: string; eventTitle: string; tickets: Ticket[] };

/* The stub's order side (mockup 08): order number, ticket count and tiers, behind a dashed tear line,
   then View tickets. */
export function StubSide({ orderId, eventTitle, tickets }: StubSideProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 border-t-2 border-dashed border-gray-200 pt-5 text-center md:w-56 md:border-t-0 md:border-l-2 md:pt-0 md:pl-8">
      <p className="flex flex-col">
        <span className="text-sm font-bold tracking-widest text-muted uppercase">Order</span>{" "}
        <span className="font-heading text-2xl font-bold break-all text-blue-dark">#{orderId}</span>
      </p>
      <p className="flex flex-col">
        <span className="font-heading text-4xl font-bold">
          {tickets.length}
          <span className="sr-only"> {tickets.length === 1 ? "ticket" : "tickets"}:</span>
        </span>{" "}
        <span className="text-muted">{tierSummary(tickets)}</span>
      </p>
      <PassDialog eventTitle={eventTitle} tickets={tickets} />
    </div>
  );
}
