import { Suspense } from "react";
import { LoadingGrid } from "@/components/common/loading-grid";
import { ExploreResults } from "@/features/explore/explore-results";
import { exploreHref, type ExploreQuery } from "@/features/explore/explore-url";
import { ResultsBoundary } from "@/features/explore/results-boundary";
import { gridColumns } from "@/features/explore/results-items";

type ResultsSectionProps = { filters: ExploreQuery };

/* Only the results load and fail; the page above them stays. The Suspense has no key on purpose: a new
   URL keeps the old results (and the count's live region) until the new ones are ready (F2-AC5). */
export function ResultsSection({ filters }: ResultsSectionProps) {
  return (
    <section aria-labelledby="results-heading">
      <h2 id="results-heading" className="sr-only">
        Results
      </h2>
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
