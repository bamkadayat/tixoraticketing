import { ChevronDown } from "lucide-react";
import type { EventFilters } from "@tixora/shared";

type SortSelectProps = { value: EventFilters["sort"] };

const options: { value: EventFilters["sort"]; label: string }[] = [
  { value: "date", label: "Soonest" },
  { value: "price", label: "Lowest price" },
  { value: "popularity", label: "Most popular" },
];

/* A native select with a visible "Sort:" label, so sorting works without JavaScript (with the Sort
   button). With JavaScript a change submits the form at once. */
export function SortSelect({ value }: SortSelectProps) {
  return (
    <div className="relative flex h-12 items-center gap-1">
      <label htmlFor="explore-sort" className="text-base font-medium text-primary">
        Sort:
      </label>
      <select
        id="explore-sort"
        name="sort"
        defaultValue={value}
        onChange={(event) => event.currentTarget.form?.requestSubmit()}
        className="h-11 appearance-none rounded-control bg-white pr-8 pl-1 field-sizing-content text-base font-medium text-primary outline-none focus-visible:ring-3 focus-visible:ring-ring"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown aria-hidden className="pointer-events-none absolute right-2 size-4 text-primary" />
    </div>
  );
}
