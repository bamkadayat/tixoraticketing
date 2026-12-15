import Link from "next/link";
import type { CalendarDay } from "@/features/explore/calendar-month";

type CalendarCellProps = { day: CalendarDay; active: boolean };

/* One day (F2-AC4), named by its label. "Today" is written out and marked with aria-current, so color
   is not the only sign. Only the active day's chips are in the tab order. role="gridcell" is what
   browsers give a td in a grid anyway; jsdom needs it spelled out. */
export function CalendarCell({ day, active }: CalendarCellProps) {
  return (
    <td
      role="gridcell"
      data-day={day.day}
      tabIndex={active ? 0 : -1}
      aria-label={day.label}
      aria-current={day.today ? "date" : undefined}
      className="h-28 border border-gray-200 p-2 align-top outline-none focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-solid focus-visible:outline-blue-dark"
    >
      <div className="flex items-center gap-2">
        <span
          className={
            day.today
              ? "inline-flex size-8 items-center justify-center rounded-full bg-action font-semibold text-primary"
              : "inline-flex size-8 items-center justify-center font-semibold text-primary"
          }
        >
          {day.day}
        </span>
        {day.today ? <span className="text-sm font-semibold text-primary">Today</span> : null}
      </div>
      <ul className="mt-1 space-y-1">
        {day.chips.map((chip) => (
          <li key={chip.key}>
            <Link
              href={chip.href}
              tabIndex={active ? 0 : -1}
              className="block truncate rounded-control bg-mist-light px-2 py-1 text-sm font-semibold text-primary outline-none hover:bg-mist focus-visible:ring-3 focus-visible:ring-ring"
            >
              {chip.title}
            </Link>
          </li>
        ))}
      </ul>
    </td>
  );
}
