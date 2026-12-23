import { MapPin } from "lucide-react";
import type { TicketOrder } from "@/lib/api";
import { StubActions } from "@/features/my-tickets/stub-actions";
import { StubCover } from "@/features/my-tickets/stub-cover";
import { StubSide } from "@/features/my-tickets/stub-side";
import { StubWhen } from "@/features/my-tickets/stub-when";
import { UsageBadge } from "@/features/my-tickets/usage-badge";

type OrderStubProps = { ticketOrder: TicketOrder; past: boolean };

/* One order as a bordered card (#306): cover, then title, date and time, venue and actions, then the
   order side behind a divider. Three columns from `lg`; from `md` the order side moves under the cover
   and details, and phones stack everything in the same order. Upcoming orders get calendar,
   directions and share; past ones their usage badge. Both open their passes from the order side. */
export function OrderStub({ ticketOrder: { order, event, tickets }, past }: OrderStubProps) {
  const date = event.dates.find((d) => d.id === order.dateId) ?? event.dates[0];
  return (
    <article className="grid gap-5 rounded-card border border-gray-200 bg-white p-3 sm:p-5 md:grid-cols-[14rem_minmax(0,1fr)] lg:grid-cols-[20rem_minmax(0,1fr)_16rem] lg:gap-8">
      <StubCover event={event} />
      <div className="flex min-w-0 flex-col gap-3 md:py-2">
        <h2 className="font-heading text-2xl leading-tight font-bold lg:text-[1.75rem]">{event.title}</h2>
        {date === undefined ? null : <StubWhen date={date} timeZone={event.timeZone} />}
        <p className="flex items-center gap-2">
          <MapPin className="size-5 shrink-0" aria-hidden="true" />
          {event.venue.name}, {event.venue.city}
        </p>
        {past ? (
          <UsageBadge tickets={tickets} />
        ) : (
          <StubActions orderId={order.id} event={event} date={date} />
        )}
      </div>
      <StubSide orderId={order.id} eventTitle={event.title} tickets={tickets} />
    </article>
  );
}
