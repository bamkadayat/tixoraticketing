import { Button } from "@/components/ui/button";
import { FiltersForm } from "@/features/explore/filters-form";
import { FiltersHeader } from "@/features/explore/filters-header";
import type { ExploreQuery } from "@/features/explore/explore-url";

type FiltersSidebarProps = { filters: ExploreQuery };

/* Desktop: every change applies at once. Without JavaScript that can't happen, so an Apply button
   is shown instead. */
export function FiltersSidebar({ filters }: FiltersSidebarProps) {
  return (
    <div className="hidden lg:block">
      <FiltersHeader filters={filters} />
      <FiltersForm filters={filters} apply="change">
        <noscript>
          <Button type="submit" className="h-11 w-full rounded-control text-base font-semibold">
            Apply filters
          </Button>
        </noscript>
      </FiltersForm>
    </div>
  );
}
