import { CoverImage } from "@/components/common/cover-image";
import type { TicketOrder } from "@/lib/api";
import { StubChips } from "@/features/my-tickets/stub-chips";
import { StubActions } from "@/features/my-tickets/stub-actions";
import { StubSide } from "@/features/my-tickets/stub-side";
import { UsageBadge } from "@/features/my-tickets/usage-badge";

type OrderStubProps = { ticketOrder: TicketOrder; past: boolean };

/* One order as a ticket stub (mockup 08): photo, title, date chips and venue, then the order side
   behind a dashed tear line. Stacks on phones. Upcoming orders get calendar, directions and share;
   past ones their usage badge. Both open their passes from the order side. */
export function OrderStub({ ticketOrder: { order, event, tickets }, past }: OrderStubProps) {
  const date = event.dates.find((d) => d.id === order.dateId) ?? event.dates[0];
  return (
    <article className="flex flex-col gap-5 md:flex-row md:gap-8">
      <div className="relative aspect-video shrink-0 overflow-hidden rounded-card md:aspect-auto md:min-h-52 md:w-56 lg:w-64">
        <CoverImage
          src={event.coverImage}
          alt={event.coverAlt}
          sizes="(min-width: 1024px) 256px, (min-width: 768px) 224px, 100vw"
        />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-3 md:py-5">
        <h2 className="font-heading text-2xl font-bold">{event.title}</h2>
        {date === undefined ? null : <StubChips date={date} timeZone={event.timeZone} />}
        <p className="text-muted">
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
