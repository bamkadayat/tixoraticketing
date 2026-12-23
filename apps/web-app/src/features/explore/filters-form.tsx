"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { categorySchema, citySchema } from "@tixora/shared";
import { categoryLabel } from "@/lib/format";
import { AccessibilityGroup } from "@/features/explore/accessibility-group";
import { ChoiceGroup } from "@/features/explore/choice-group";
import {
  exploreHref,
  filterEntries,
  withoutFilterFields,
  type ExploreQuery,
} from "@/features/explore/explore-url";
import { PriceSlider } from "@/features/explore/price-slider";
import { useExploreSubmit } from "@/features/explore/use-explore-submit";

type FiltersFormProps = {
  filters: ExploreQuery;
  /* "change" applies every change at once (desktop sidebar); "submit" waits for the submit button. */
  apply: "change" | "submit";
  onApplied?: () => void;
  children?: ReactNode;
};

const categories = categorySchema.options.map((value) => ({ value, label: categoryLabel(value) }));
const cities = citySchema.options.map((value) => ({ value, label: value }));

/* A real GET form, so it works without JavaScript (the children hold its submit button). Search, sort
   and any other URL values ride along as hidden fields. The fields start from the URL and are never
   kept anywhere else (F2-AC1). */
export function FiltersForm({ filters, apply, onApplied, children }: FiltersFormProps) {
  const handleSubmit = useExploreSubmit(apply === "change" ? "replace" : "push", onApplied);
  const form = useRef<HTMLFormElement>(null);
  const url = exploreHref(filters);
  /* Back, forward and Clear all change the URL from outside the form. React has already moved the
     boxes' defaults to the new URL; this shows them. Not reset(): the price slider would jump back to
     the value it first had. Remounting instead would lose focus after every change; after the form's
     own change this changes nothing. */
  useEffect(() => {
    for (const field of form.current?.elements ?? []) {
      if (field instanceof HTMLInputElement && field.type !== "hidden") field.checked = field.defaultChecked;
    }
  }, [url]);
  return (
    <form
      ref={form}
      action="/events"
      method="get"
      aria-label="Filters"
      onSubmit={handleSubmit}
      onChange={
        apply === "change"
          ? (event) => {
              event.currentTarget.requestSubmit();
            }
          : undefined
      }
      className="grid gap-6"
    >
      {filterEntries(withoutFilterFields(filters)).map(([key, value]) => (
        <input key={key} type="hidden" name={key} value={value} />
      ))}
      <div className="divide-y divide-gray-200 *:not-first:mt-6 *:not-last:pb-6">
        <ChoiceGroup
          legend="Category"
          name="category"
          allLabel="All categories"
          choices={categories}
          value={filters.category}
        />
        <ChoiceGroup legend="City" name="city" allLabel="All cities" choices={cities} value={filters.city} />
        <PriceSlider value={filters.maxPrice} submitOnCommit={apply === "change"} />
        <AccessibilityGroup filters={filters} />
      </div>
      {children}
    </form>
  );
}
