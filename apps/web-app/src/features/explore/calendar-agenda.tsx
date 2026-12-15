import Link from "next/link";
import type { CalendarDay } from "@/features/explore/calendar-month";

type CalendarAgendaProps = { days: CalendarDay[] };

/* Phones (no mockup, Q-029): seven columns don't fit at 360px, so the month is a list of the days that
   have events. */
export function CalendarAgenda({ days }: CalendarAgendaProps) {
  return (
    <ol className="grid gap-6 md:hidden">
      {days
        .filter((day) => day.chips.length > 0)
        .map((day) => (
          <li key={day.day} aria-current={day.today ? "date" : undefined}>
            <h4 className="flex items-center gap-2 font-heading text-lg font-bold text-primary">
              {day.heading}
              {day.today ? (
                <span className="rounded-control bg-action px-2 py-0.5 text-sm text-primary">Today</span>
              ) : null}
            </h4>
            <ul className="mt-2 grid gap-2">
              {day.chips.map((chip) => (
                <li key={chip.key}>
                  <Link
                    href={chip.href}
                    className="flex min-h-11 items-center rounded-control bg-mist-light px-3 font-semibold text-primary outline-none hover:bg-mist focus-visible:ring-3 focus-visible:ring-ring"
                  >
                    {chip.title}
                  </Link>
                </li>
              ))}
            </ul>
          </li>
        ))}
    </ol>
  );
}
