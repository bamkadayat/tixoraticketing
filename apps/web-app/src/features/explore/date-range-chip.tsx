import Link from "next/link";
import { CalendarDays, X } from "lucide-react";
import { formatRange } from "@/lib/format";
import { exploreHref, type ExploreQuery } from "@/features/explore/explore-url";

type DateRangeChipProps = { filters: ExploreQuery };

const OSLO = "Europe/Oslo";
const day = (date: string) => formatRange(date, date, OSLO);

/* "Dec 26 – 27", "From Dec 26" or "Until Dec 27", as Oslo days like the API compares them (Q-006).
   Null when no date is set. */
function rangeLabel(from: string | undefined, to: string | undefined): string | null {
  if (from === undefined) return to === undefined ? null : `Until ${day(to)}`;
  return to === undefined ? `From ${day(from)}` : formatRange(from, to, OSLO);
}

/* The active date range in grid and list (the calendar shows its month instead). A link, so removing
   it works without JavaScript; it drops both dates and keeps every other filter. */
export function DateRangeChip({ filters }: DateRangeChipProps) {
  const { from, to, ...rest } = filters;
  const label = rangeLabel(from, to);
  if (label === null) return null;
  return (
    <div className="mb-4 flex">
      <Link
        href={exploreHref(rest)}
        className="inline-flex min-h-11 items-center gap-2 rounded-control border border-mist bg-white px-3 text-sm font-semibold text-blue-dark outline-none hover:bg-gray-50 focus-visible:ring-3 focus-visible:ring-ring"
      >
        <CalendarDays aria-hidden className="size-4" />
        <span className="sr-only">Remove date filter:</span> {label}
        <X aria-hidden className="size-4" />
      </Link>
    </div>
  );
}
