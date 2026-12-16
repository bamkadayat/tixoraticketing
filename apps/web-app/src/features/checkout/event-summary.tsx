import type { Event } from "@tixora/shared";
import { CoverImage } from "@/components/common/cover-image";
import { formatDateTime, formatRange } from "@/lib/format";

/* The grey band in step 1's left column (Q-042): cover, title, when and where. A Server Component:
   the browser's date range text can differ from the server's, which would break hydration. */
export function EventSummary({ event }: { event: Event }) {
  const first = event.dates[0];
  const last = event.dates.at(-1);
  const when =
    first === undefined || last === undefined
      ? ""
      : event.dates.length === 1
        ? formatDateTime(first.startsAt, event.timeZone)
        : formatRange(first.startsAt, last.endsAt, event.timeZone);
  return (
    <div className="flex items-center gap-4 rounded-card bg-gray-50 p-4 md:p-6">
      <div className="size-16 shrink-0 overflow-hidden rounded-control md:size-20">
        <CoverImage src={event.coverImage} alt="" sizes="80px" />
      </div>
      <div className="min-w-0">
        <h2 className="font-heading text-xl font-bold md:text-2xl">{event.title}</h2>
        <p className="mt-1 text-muted">
          {when} · {event.venue.name}, {event.venue.city}
        </p>
      </div>
    </div>
  );
}
