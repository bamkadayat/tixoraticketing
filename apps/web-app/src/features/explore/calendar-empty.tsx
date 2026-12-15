import Link from "next/link";
import { EmptyState } from "@/components/common/empty-state";
import { calendarLinkClass } from "@/features/explore/calendar-header";
import { monthRange, shiftMonth, type CalendarMonth } from "@/features/explore/calendar-month";
import { exploreHref, filterEntries, type ExploreQuery } from "@/features/explore/explore-url";

type CalendarEmptyProps = { filters: ExploreQuery; month: CalendarMonth };

/* An empty month (no mockup, Q-029). The grid stays below it, so today is still marked. Clear filters
   keeps the month, the search's sort and the view (F2-AC6). */
export function CalendarEmpty({ filters, month }: CalendarEmptyProps) {
  const { view, from, to, sort, ...rest } = filters;
  return (
    <div className="mb-6">
      <EmptyState
        headingLevel="h3"
        title="Nothing on this month"
        description="Try the next month, or clear the filters to see every event."
        action={
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              href={exploreHref({ ...rest, sort, view: "calendar", ...monthRange(shiftMonth(month, 1)) })}
              className={calendarLinkClass}
            >
              Next month
            </Link>
            {filterEntries(rest).length > 0 ? (
              <Link
                href={exploreHref({ sort, view: "calendar", ...monthRange(month) })}
                className={calendarLinkClass}
              >
                Clear filters
              </Link>
            ) : null}
          </div>
        }
      />
    </div>
  );
}
