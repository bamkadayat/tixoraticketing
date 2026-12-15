import { api } from "@/lib/api";
import { CalendarAgenda } from "@/features/explore/calendar-agenda";
import { CalendarEmpty } from "@/features/explore/calendar-empty";
import { CalendarGrid } from "@/features/explore/calendar-grid";
import { CalendarHeader } from "@/features/explore/calendar-header";
import {
  buildMonth,
  monthLabel,
  monthRange,
  osloDayKey,
  visibleMonth,
} from "@/features/explore/calendar-month";
import type { ExploreQuery } from "@/features/explore/explore-url";

type CalendarResultsProps = { filters: ExploreQuery };

/* The contract's largest page (Q-004); a month of small venues fits in one. */
const MONTH_LIMIT = 100;

function countText(count: number, more: boolean, month: string): string {
  if (count === 0) return `No events in ${month}`;
  return `Showing ${more ? "the first " : ""}${String(count)} ${count === 1 ? "event" : "events"} in ${month}`;
}

/* The month view (mockup 03): a table from 768px, an agenda on phones. The count stays one polite live
   region while the month changes (F2-AC5). */
export async function CalendarResults({ filters }: CalendarResultsProps) {
  const now = new Date();
  const month = visibleMonth(filters.from, now);
  const { view, from, to, ...apiFilters } = filters;
  const range = monthRange(month);
  const { items, nextCursor } = await api.listEvents({ ...apiFilters, ...range, limit: MONTH_LIMIT });
  const { days, weeks } = buildMonth(items, month, osloDayKey(now));
  const today = days.find((day) => day.today)?.day;
  const name = `${monthLabel(month).month} ${monthLabel(month).year}`;
  return (
    <>
      <CalendarHeader filters={filters} month={month} />
      <p role="status" className="mb-4 font-heading text-xl font-bold">
        {countText(items.length, nextCursor !== null, name)}
      </p>
      {items.length === 0 ? <CalendarEmpty filters={filters} month={month} /> : null}
      <div className="hidden md:block">
        <CalendarGrid key={range.from} weeks={weeks} startDay={today ?? 1} label={name} />
      </div>
      <CalendarAgenda days={days} />
      {nextCursor === null ? null : (
        <p className="mt-6 text-center text-muted">Narrow your filters to see the rest of this month.</p>
      )}
    </>
  );
}
