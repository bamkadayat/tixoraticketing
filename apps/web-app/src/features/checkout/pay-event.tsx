import type { Event, EventDate } from "@tixora/shared";
import { formatDateTime } from "@/lib/format";

const part = (iso: string, timeZone: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-GB", { timeZone, ...options }).format(new Date(iso));

/* The event on step 2 (mockup 06b): a date tile for the held evening, the title, when and where. The
   tile repeats the line under the title, so screen readers skip it. */
export function PayEvent({ event, date }: { event: Event; date: EventDate }) {
  return (
    <div className="flex items-center gap-4 rounded-card border border-gray-200 p-4 md:p-5">
      <div
        aria-hidden="true"
        className="flex size-16 shrink-0 flex-col items-center justify-center rounded-control bg-primary"
      >
        <span className="text-xs font-bold tracking-wide text-amber uppercase">
          {part(date.startsAt, event.timeZone, { month: "short" })}
        </span>
        <span className="font-heading text-2xl leading-none font-bold text-white">
          {part(date.startsAt, event.timeZone, { day: "numeric" })}
        </span>
      </div>
      <div className="min-w-0">
        <h2 className="font-heading text-xl font-bold">{event.title}</h2>
        <p className="mt-1 text-muted">
          {formatDateTime(date.startsAt, event.timeZone)} · {event.venue.name}, {event.venue.city}
        </p>
      </div>
    </div>
  );
}
