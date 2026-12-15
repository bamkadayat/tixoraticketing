import type { EventFilters } from "@tixora/shared";
import { ExploreHeader } from "@/features/explore/explore-header";
import { exploreHref } from "@/features/explore/explore-url";
import { ResultsSection } from "@/features/explore/results-section";
import { SearchSortForm } from "@/features/explore/search-sort-form";

type ExplorePageProps = { filters: EventFilters };

/* Mockup 02: heading, then a toolbar row, then the results. The form is keyed on the URL so its
   fields follow back and forward navigation. */
export function ExplorePage({ filters }: ExplorePageProps) {
  return (
    <div className="pb-16">
      <ExploreHeader />
      <div className="mt-10">
        <SearchSortForm key={exploreHref(filters)} filters={filters} />
      </div>
      <div className="mt-10">
        <ResultsSection filters={filters} />
      </div>
    </div>
  );
}
