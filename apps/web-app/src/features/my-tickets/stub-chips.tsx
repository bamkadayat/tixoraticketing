import type { EventDate } from "@tixora/shared";
import { formatDate } from "@/lib/format";

type StubChipsProps = { date: EventDate; timeZone: string };

const chip = "rounded-control border border-mist bg-white px-3 py-1 text-sm font-semibold text-blue-dark";

/* "16:00" in the event's time zone. Local until lib/format has a time-only format (requested in the PR). */
function formatTime(iso: string, timeZone: string): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(new Date(iso));
}

/* The date chip and the doors time, or the start and end time when doors aren't set (mockup 08). */
export function StubChips({ date, timeZone }: StubChipsProps) {
  return (
    <p className="flex flex-wrap gap-2">
      <time dateTime={date.startsAt} className={chip}>
        {formatDate(date.startsAt, timeZone)}
      </time>
      {date.doorsAt === undefined ? (
        <span className={chip}>
          {formatTime(date.startsAt, timeZone)}–{formatTime(date.endsAt, timeZone)}
        </span>
      ) : (
        <time dateTime={date.doorsAt} className={chip}>
          Doors {formatTime(date.doorsAt, timeZone)}
        </time>
      )}
    </p>
  );
}
