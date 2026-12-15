"use client";

import type { SubmitEvent } from "react";
import { useRouter } from "next/navigation";
import { SearchIcon } from "lucide-react";
import type { EventFilters } from "@tixora/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { exploreHref, filterEntries, parseExploreUrl } from "@/features/explore/explore-url";
import { SortSelect } from "@/features/explore/sort-select";

type SearchSortFormProps = { filters: EventFilters };

/* A real GET form, so search and sort work without JavaScript. The other filters ride along as hidden
   fields, so a new search keeps them. With JavaScript the URL leaves out empty values. */
export function SearchSortForm({ filters }: SearchSortFormProps) {
  const router = useRouter();
  const { q, sort, ...rest } = filters;

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = [...new FormData(event.currentTarget)].filter(
      (entry): entry is [string, string] => typeof entry[1] === "string",
    );
    router.push(exploreHref(parseExploreUrl(Object.fromEntries(values))));
  }

  return (
    <form
      action="/events"
      method="get"
      role="search"
      onSubmit={handleSubmit}
      className="flex flex-col gap-3 sm:flex-row"
    >
      {filterEntries(rest).map(([key, value]) => (
        <input key={key} type="hidden" name={key} value={value} />
      ))}
      <div className="flex flex-1 items-center gap-2 rounded-card border border-gray-400 bg-white p-1.5 pl-3 has-[input:focus-visible]:ring-3 has-[input:focus-visible]:ring-ring/50">
        <label htmlFor="explore-q" className="sr-only">
          Search events
        </label>
        <SearchIcon aria-hidden className="size-4 shrink-0 text-blue-dark" />
        <Input
          id="explore-q"
          name="q"
          type="search"
          defaultValue={q}
          placeholder="Search events, artists, venues…"
          className="h-9 border-0 px-1 text-base text-primary placeholder:text-muted focus-visible:ring-0 md:text-base"
        />
        <Button type="submit" className="h-9 rounded-control px-4 text-base font-semibold">
          Search
        </Button>
      </div>
      <SortSelect value={sort} />
    </form>
  );
}
