import type { Event } from "@tixora/shared";
import { StatusTag } from "@/components/common/status-tag";
import { categoryLabel, eventBadges } from "@/lib/format";

type EventTagsProps = { event: Event };

/* The tag row of the grid's TicketCard, for the list card's dark body (a local copy until it is
   shared). */
export function EventTags({ event }: EventTagsProps) {
  const days = event.dates.length;
  return (
    <div className="flex flex-wrap gap-1.5">
      <span className="rounded-control bg-amber px-2 py-1 text-xs font-semibold text-primary">
        {categoryLabel(event.category)}
      </span>
      {days > 1 ? (
        <span className="rounded-control border border-mist px-2 py-1 text-xs font-semibold text-white">
          {days} days
        </span>
      ) : null}
      {event.status === "sold_out" ? <StatusTag status="sold_out" className="border border-mist" /> : null}
      {eventBadges(event).map((badge) => (
        <StatusTag key={badge} status={badge} />
      ))}
    </div>
  );
}
