import type { EventDate } from "@tixora/shared";
import { Calendar, Clock } from "lucide-react";
import { formatDate } from "@/lib/format";
import { formatTime } from "@/features/my-tickets/format-time";

type StubWhenProps = { date: EventDate; timeZone: string };

/* "Sat, Jan 16 | 20:00 – 23:00" with calendar and clock icons (#306). */
export function StubWhen({ date, timeZone }: StubWhenProps) {
  return (
    <p className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <span className="inline-flex items-center gap-2">
        <Calendar className="size-5 shrink-0" aria-hidden="true" />
        <time dateTime={date.startsAt}>{formatDate(date.startsAt, timeZone)}</time>
      </span>
      <span className="h-5 w-px bg-gray-200" aria-hidden="true" />
      <span className="inline-flex items-center gap-2">
        <Clock className="size-5 shrink-0" aria-hidden="true" />
        {formatTime(date.startsAt, timeZone)} – {formatTime(date.endsAt, timeZone)}
      </span>
    </p>
  );
}
