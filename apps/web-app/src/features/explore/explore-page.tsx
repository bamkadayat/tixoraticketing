import { Button } from "@/components/ui/button";
import { ExploreHeader } from "@/features/explore/explore-header";
import type { ExploreQuery } from "@/features/explore/explore-url";
import { FiltersForm } from "@/features/explore/filters-form";
import { FiltersHeader } from "@/features/explore/filters-header";
import { FiltersSidebar } from "@/features/explore/filters-sidebar";
import { ResultsSection } from "@/features/explore/results-section";

type ExplorePageProps = { filters: ExploreQuery };

/* The photo band with the search, then the filters sidebar next to the results, which start with their
   toolbar; so the tab order is search, filters, toolbar, results. Below 1024px the toolbar's Filters
   button opens a sheet instead. Without JavaScript the sheet can't open, so the filter form is shown
   above the results. */
export function ExplorePage({ filters }: ExplorePageProps) {
  return (
    <>
      <ExploreHeader filters={filters} />
      <div className="mx-auto max-w-[1180px] px-6 pt-10 pb-16">
        <noscript>
          <div className="mb-10 lg:hidden">
            <FiltersHeader filters={filters} />
            <FiltersForm filters={filters} apply="submit">
              <Button type="submit" className="h-11 w-full rounded-control text-base font-semibold">
                Apply filters
              </Button>
            </FiltersForm>
          </div>
        </noscript>
        <div className="lg:grid lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-10">
          <FiltersSidebar filters={filters} />
          <ResultsSection filters={filters} />
        </div>
      </div>
    </>
  );
}
