"use client";

import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { exploreHref, filterEntries, type ExploreQuery } from "@/features/explore/explore-url";
import { SortSelect } from "@/features/explore/sort-select";
import { useExploreSubmit } from "@/features/explore/use-explore-submit";

type SortFormProps = { filters: ExploreQuery };

/* A real GET form; with JavaScript a change submits it at once, without it the Sort button does. The
   other URL values ride along as hidden fields. Back and forward change the URL from outside the form;
   React never moves a select's default, so the sort is set here. */
export function SortForm({ filters }: SortFormProps) {
  const handleSubmit = useExploreSubmit("push");
  const form = useRef<HTMLFormElement>(null);
  const { sort, ...rest } = filters;
  const url = exploreHref(filters);
  useEffect(() => {
    const select = form.current?.elements.namedItem("sort");
    if (select instanceof HTMLSelectElement) select.value = sort;
  }, [url, sort]);

  return (
    <form ref={form} action="/events" method="get" onSubmit={handleSubmit} className="flex gap-2">
      {filterEntries(rest).map(([key, value]) => (
        <input key={key} type="hidden" name={key} value={value} />
      ))}
      <SortSelect value={sort} />
      <noscript>
        <Button type="submit" className="h-12 rounded-control px-4 text-base font-semibold">
          Sort
        </Button>
      </noscript>
    </form>
  );
}
