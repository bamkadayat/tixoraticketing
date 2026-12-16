import type { EventDate } from "@tixora/shared";
import { formatDate } from "@/lib/format";
import { formatTime } from "@/features/my-tickets/format-time";

type StubChipsProps = { date: EventDate; timeZone: string };

const chip = "rounded-control border border-mist bg-white px-3 py-1 text-sm font-semibold text-blue-dark";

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
