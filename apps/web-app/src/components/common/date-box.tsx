import { CalendarDays } from "lucide-react";
import type { EventDate } from "@tixora/shared";
import { formatDateTime, formatRange } from "@/lib/format";

type DateBoxProps = { dates: Pick<EventDate, "startsAt" | "endsAt">[]; timeZone: string };

/* The date chip on dark ticket cards (mockup 01): one evening shows its start time, several show the range. */
export function DateBox({ dates, timeZone }: DateBoxProps) {
  const first = dates[0];
  const last = dates.at(-1);
  if (first === undefined || last === undefined) return null;
  const text =
    dates.length === 1
      ? formatDateTime(first.startsAt, timeZone)
      : formatRange(first.startsAt, last.endsAt, timeZone);
  return (
    <span className="inline-flex items-center gap-2 rounded-control border border-amber px-2.5 py-1 text-sm font-semibold text-white">
      <CalendarDays className="size-4" aria-hidden="true" />
      <time dateTime={first.startsAt}>{text}</time>
    </span>
  );
}
