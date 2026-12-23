import type { Event, EventDate } from "@tixora/shared";
import { CalendarButton } from "@/features/my-tickets/calendar-button";
import { DirectionsLink } from "@/features/my-tickets/directions-link";
import { formatTime } from "@/features/my-tickets/format-time";
import { ShareButton } from "@/features/my-tickets/share-button";

type StubActionsProps = { orderId: string; event: Event; date: EventDate | undefined };

/* Add to calendar, directions and share under an upcoming order (mockup 08). The calendar entry
   runs from the start, with the doors time in its notes. */
export function StubActions({ orderId, event, date }: StubActionsProps) {
  const { venue } = event;
  const doors = date?.doorsAt === undefined ? "" : ` · Doors ${formatTime(date.doorsAt, event.timeZone)}`;
  return (
    <div className="mt-2 flex flex-wrap items-center gap-2 sm:gap-3 lg:mt-3">
      {date === undefined ? null : (
        <CalendarButton
          orderId={orderId}
          title={event.title}
          slug={event.slug}
          location={`${venue.name}, ${venue.address}, ${venue.postalCode} ${venue.city}`}
          details={`Order #${orderId}${doors}`}
          startsAt={date.startsAt}
          endsAt={date.endsAt}
        />
      )}
      <DirectionsLink venue={venue} />
      <ShareButton slug={event.slug} title={event.title} />
    </div>
  );
}
