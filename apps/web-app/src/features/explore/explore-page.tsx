import type { EventFilters } from "@tixora/shared";
import { Button } from "@/components/ui/button";
import { ExploreHeader } from "@/features/explore/explore-header";
import { exploreHref } from "@/features/explore/explore-url";
import { FiltersForm } from "@/features/explore/filters-form";
import { FiltersHeader } from "@/features/explore/filters-header";
import { FiltersSheet } from "@/features/explore/filters-sheet";
import { FiltersSidebar } from "@/features/explore/filters-sidebar";
import { ResultsSection } from "@/features/explore/results-section";
import { SearchSortForm } from "@/features/explore/search-sort-form";

type ExplorePageProps = { filters: EventFilters };

/* Mockup 02: heading, then a toolbar row, then the filters sidebar next to the results. The search form
   is keyed on the URL so its fields follow back and forward navigation (the filter form resets itself).
   Without JavaScript the mobile sheet
   can't open, so the filter form is shown above the results instead. */
export function ExplorePage({ filters }: ExplorePageProps) {
  return (
    <div className="pb-16">
      <ExploreHeader />
      <div className="mt-10 flex flex-col gap-3 sm:flex-row">
        <div className="flex-1">
          <SearchSortForm key={exploreHref(filters)} filters={filters} />
        </div>
        <FiltersSheet filters={filters} />
      </div>
      <noscript>
        <div className="mt-10 lg:hidden">
          <FiltersHeader filters={filters} />
          <FiltersForm filters={filters} apply="submit">
            <Button type="submit" className="h-11 w-full rounded-control text-base font-semibold">
              Apply filters
            </Button>
          </FiltersForm>
        </div>
      </noscript>
      <div className="mt-10 lg:grid lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-10">
        <FiltersSidebar filters={filters} />
        <ResultsSection filters={filters} />
      </div>
    </div>
  );
}
