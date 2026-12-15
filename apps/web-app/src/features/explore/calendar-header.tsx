import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { AccentHeading } from "@/components/common/accent-heading";
import { monthLabel, monthRange, shiftMonth, type CalendarMonth } from "@/features/explore/calendar-month";
import { exploreHref, type ExploreQuery } from "@/features/explore/explore-url";

type CalendarHeaderProps = { filters: ExploreQuery; month: CalendarMonth };

export const calendarLinkClass =
  "inline-flex h-11 min-w-11 items-center justify-center rounded-control border border-gray-200 bg-white px-3 font-semibold text-primary outline-none hover:bg-gray-50 focus-visible:ring-3 focus-visible:ring-ring";

/* Mockup 03: the month, then Today, previous and next. Links, so they work without JavaScript and keep
   every filter (F2-AC1). Today leaves the dates out: no dates means the current month. */
export function CalendarHeader({ filters, month }: CalendarHeaderProps) {
  const { from, to, ...rest } = filters;
  const prev = shiftMonth(month, -1);
  const next = shiftMonth(month, 1);
  const label = monthLabel(month);
  const name = (m: CalendarMonth) => `${monthLabel(m).month} ${monthLabel(m).year}`;
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
      <AccentHeading as="h3" bold={label.month} accent={label.year} className="md:text-4xl" />
      <div className="flex gap-2">
        <Link href={exploreHref(rest)} className={calendarLinkClass}>
          Today
        </Link>
        <Link href={exploreHref({ ...rest, ...monthRange(prev) })} className={calendarLinkClass}>
          <ChevronLeft aria-hidden className="size-5" />
          <span className="sr-only">Previous month, {name(prev)}</span>
        </Link>
        <Link href={exploreHref({ ...rest, ...monthRange(next) })} className={calendarLinkClass}>
          <ChevronRight aria-hidden className="size-5" />
          <span className="sr-only">Next month, {name(next)}</span>
        </Link>
      </div>
    </div>
  );
}
