import type { ExploreQuery } from "@/features/explore/explore-url";
import { FiltersSheet } from "@/features/explore/filters-sheet";
import { SortForm } from "@/features/explore/sort-form";
import { ViewSwitcher } from "@/features/explore/view-switcher";

type ResultsToolbarProps = { filters: ExploreQuery };

/* Above the results: Filters (the sheet, below 1024px), the view switcher and the sort. From 1280px the
   results count sits on the left of this row (resultsCountClass). */
export function ResultsToolbar({ filters }: ResultsToolbarProps) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3 sm:justify-end">
      <FiltersSheet filters={filters} />
      <ViewSwitcher filters={filters} />
      <SortForm filters={filters} />
    </div>
  );
}
