"use client";

import { CalendarDays, LayoutGrid, List, type LucideIcon } from "lucide-react";
import { filterEntries, type ExploreQuery, type ExploreView } from "@/features/explore/explore-url";
import { useExploreSubmit } from "@/features/explore/use-explore-submit";

type ViewSwitcherProps = { filters: ExploreQuery };

const views: { value: ExploreView; label: string; Icon: LucideIcon }[] = [
  { value: "grid", label: "Grid", Icon: LayoutGrid },
  { value: "list", label: "List", Icon: List },
  { value: "calendar", label: "Calendar", Icon: CalendarDays },
];

/* Toggle buttons with aria-pressed (F2-AC3) in a real GET form, so switching works without
   JavaScript. Every other URL value rides along as a hidden field. The form is never remounted, so
   focus stays on the pressed button after the navigation. On phones the icons are left out, so the
   switcher fits next to the Filters button. */
export function ViewSwitcher({ filters }: ViewSwitcherProps) {
  const handleSubmit = useExploreSubmit("push");
  const { view = "grid", ...rest } = filters;
  return (
    <form action="/events" method="get" onSubmit={handleSubmit}>
      {filterEntries(rest).map(([key, value]) => (
        <input key={key} type="hidden" name={key} value={value} />
      ))}
      <div
        role="group"
        aria-label="View"
        className="flex h-12 items-center gap-1 rounded-card border border-gray-200 bg-white p-1"
      >
        {views.map(({ value, label, Icon }) => (
          <button
            key={value}
            type="submit"
            name="view"
            value={value}
            aria-pressed={view === value}
            className="inline-flex h-full items-center gap-2 rounded-control px-2 font-semibold sm:px-3 text-primary outline-none hover:aria-[pressed=false]:bg-gray-50 focus-visible:ring-3 focus-visible:ring-ring aria-pressed:bg-primary aria-pressed:text-white"
          >
            <Icon aria-hidden className="hidden size-4 sm:block" />
            {label}
          </button>
        ))}
      </div>
    </form>
  );
}
