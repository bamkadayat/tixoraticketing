"use client";

import { useState } from "react";
import { ChevronDown, MapPinIcon, SearchIcon } from "lucide-react";
import { citySchema } from "@tixora/shared";
import { DateRangePicker } from "@/components/common/date-range-picker";
import type { IsoRange } from "@/components/common/date-range-values";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { exploreHref, filterEntries, type ExploreQuery } from "@/features/explore/explore-url";
import { useExploreSubmit } from "@/features/explore/use-explore-submit";

type HeaderSearchProps = { filters: ExploreQuery };

/* What the fields show, and the URL they started from. */
type Draft = { url: string; q: string; city: string; range: IsoRange };

function fromUrl({ q, city, from, to }: ExploreQuery, url: string): Draft {
  return {
    url,
    q: q ?? "",
    city: city ?? "",
    range: { ...(from !== undefined && { from }), ...(to !== undefined && { to }) },
  };
}

/* A real GET form like the home search: text, city and dates. Every other URL value rides along as a
   hidden field. The dates travel as hidden fields too, so a search without JavaScript keeps them (the
   picker itself needs JavaScript). When the URL changes from outside (the sidebar's city, back,
   forward) the fields start again from it, so this city and the sidebar's always agree. */
export function HeaderSearch({ filters }: HeaderSearchProps) {
  const handleSubmit = useExploreSubmit("push");
  const url = exploreHref(filters);
  const [draft, setDraft] = useState(() => fromUrl(filters, url));
  const current = draft.url === url ? draft : fromUrl(filters, url);
  const edit = (change: Partial<Draft>) => {
    setDraft({ ...current, ...change });
  };
  const { q, city, from, to, ...rest } = filters;
  return (
    <form
      action="/events"
      method="get"
      role="search"
      onSubmit={handleSubmit}
      className="mt-8 flex flex-col gap-2 rounded-card bg-white p-2 sm:flex-row sm:flex-wrap sm:items-center lg:flex-nowrap"
    >
      {filterEntries({ ...rest, ...current.range }).map(([key, value]) => (
        <input key={key} type="hidden" name={key} value={value} />
      ))}
      <div className="relative flex flex-1 items-center sm:basis-full lg:basis-0">
        <label htmlFor="explore-q" className="sr-only">
          Search events
        </label>
        <SearchIcon aria-hidden className="pointer-events-none absolute left-3 size-4 text-blue-dark" />
        <Input
          id="explore-q"
          name="q"
          type="search"
          value={current.q}
          onChange={(event) => {
            edit({ q: event.target.value });
          }}
          placeholder="Search events, artists or venues"
          className="h-11 rounded-control border-0 pl-9 text-base text-primary placeholder:text-muted md:text-base"
        />
      </div>
      <div className="relative flex items-center sm:w-48 lg:border-l lg:border-gray-200">
        <label htmlFor="explore-city" className="sr-only">
          City
        </label>
        <MapPinIcon aria-hidden className="pointer-events-none absolute left-3 size-4 text-action" />
        <select
          id="explore-city"
          name="city"
          value={current.city}
          onChange={(event) => {
            edit({ city: event.target.value });
          }}
          className="h-11 w-full appearance-none rounded-control bg-white pr-8 pl-9 text-base font-medium text-primary outline-none focus-visible:ring-3 focus-visible:ring-ring"
        >
          <option value="">All cities</option>
          {citySchema.options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        <ChevronDown aria-hidden className="pointer-events-none absolute right-3 size-4 text-blue-dark" />
      </div>
      <div className="sm:flex-1 sm:border-l sm:border-gray-200 lg:w-48 lg:flex-none">
        <DateRangePicker
          label="Date"
          value={current.range}
          onChange={(range) => {
            edit({ range });
          }}
        />
      </div>
      <Button
        type="submit"
        className="h-11 rounded-control px-6 text-base font-semibold sm:basis-full lg:basis-auto"
      >
        Search
      </Button>
    </form>
  );
}
