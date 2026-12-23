import { Suspense } from "react";
import { LoadingGrid } from "@/components/common/loading-grid";
import { CalendarHeader } from "@/features/explore/calendar-header";
import { visibleMonth } from "@/features/explore/calendar-month";
import { DateRangeChip } from "@/features/explore/date-range-chip";
import { ExploreResults } from "@/features/explore/explore-results";
import { exploreHref, type ExploreQuery } from "@/features/explore/explore-url";
import { ResultsBoundary } from "@/features/explore/results-boundary";
import { ResultsToolbar } from "@/features/explore/results-toolbar";
import { gridColumns } from "@/features/explore/results-items";

type ResultsSectionProps = { filters: ExploreQuery };

/* Only the results load and fail; the page above them stays. The Suspense has no key on purpose: a new
   URL keeps the old results (and the count's live region) until the new ones are ready (F2-AC5). The
   calendar's month links need no data, so they stay outside the boundary and in the first HTML. */
export function ResultsSection({ filters }: ResultsSectionProps) {
  return (
    <section aria-labelledby="results-heading" className="relative">
      <h2 id="results-heading" className="sr-only">
        Results
      </h2>
      <ResultsToolbar filters={filters} />
      {filters.view === "calendar" ? (
        <CalendarHeader filters={filters} month={visibleMonth(filters.from, new Date())} />
      ) : (
        <DateRangeChip filters={filters} />
      )}
      <ResultsBoundary url={exploreHref(filters)}>
        <Suspense
          fallback={
            <LoadingGrid
              label={filters.view === "calendar" ? "Loading calendar" : "Loading events"}
              className={filters.view === "list" ? "sm:grid-cols-1 lg:grid-cols-1" : gridColumns}
            />
          }
        >
          <ExploreResults filters={filters} />
        </Suspense>
      </ResultsBoundary>
    </section>
  );
}
