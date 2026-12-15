import { Suspense } from "react";
import type { EventFilters } from "@tixora/shared";
import { LoadingGrid } from "@/components/common/loading-grid";
import { ExploreResults } from "@/features/explore/explore-results";
import { exploreHref } from "@/features/explore/explore-url";
import { ResultsBoundary } from "@/features/explore/results-boundary";

type ResultsSectionProps = { filters: EventFilters };

/* Only the results load and fail; the page above them stays. The Suspense has no key on purpose: a new
   URL keeps the old results (and the count's live region) until the new ones are ready (F2-AC5). */
export function ResultsSection({ filters }: ResultsSectionProps) {
  return (
    <section aria-labelledby="results-heading">
      <h2 id="results-heading" className="sr-only">
        Results
      </h2>
      <ResultsBoundary url={exploreHref(filters)}>
        <Suspense fallback={<LoadingGrid label="Loading events" />}>
          <ExploreResults filters={filters} />
        </Suspense>
      </ResultsBoundary>
    </section>
  );
}
