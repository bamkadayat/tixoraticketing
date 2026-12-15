import { ArrowDownUp } from "lucide-react";
import type { EventFilters } from "@tixora/shared";

type SortSelectProps = { value: EventFilters["sort"] };

const options: { value: EventFilters["sort"]; label: string }[] = [
  { value: "date", label: "Date (soonest)" },
  { value: "price", label: "Price (lowest)" },
  { value: "popularity", label: "Most popular" },
];

/* A native select, so sorting works without JavaScript (with the Search button). With JavaScript a
   change submits the form at once. */
export function SortSelect({ value }: SortSelectProps) {
  return (
    <div className="relative flex items-center">
      <label htmlFor="explore-sort" className="sr-only">
        Sort by
      </label>
      <ArrowDownUp aria-hidden className="pointer-events-none absolute left-3 size-4 text-blue-dark" />
      <select
        id="explore-sort"
        name="sort"
        defaultValue={value}
        onChange={(event) => event.currentTarget.form?.requestSubmit()}
        className="h-12 w-full rounded-card border border-gray-400 bg-white pr-3 pl-9 text-base font-semibold text-primary outline-none focus-visible:ring-3 focus-visible:ring-ring/50 sm:w-56"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
