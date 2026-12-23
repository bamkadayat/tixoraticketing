"use client";

import { useState, type SubmitEvent } from "react";
import { useRouter } from "next/navigation";
import { SearchIcon } from "lucide-react";
import { citySchema, type City } from "@tixora/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DateRangePicker } from "@/components/common/date-range-picker";
import type { IsoRange } from "@/components/common/date-range-values";
import { LocationSelect } from "@/features/home/location-select";
import { findNearMe } from "@/features/home/near-me";
import { searchUrl } from "@/features/home/search-url";

/* F1-AC1: a real GET form, so it works without JavaScript (then without a date: the picker needs
   JavaScript). With JavaScript it skips empty values, resolves "Near me" first (F1-AC2) and adds the
   applied dates as `from`/`to` (#292). */
export function SearchForm() {
  const router = useRouter();
  const [locating, setLocating] = useState(false);
  const [range, setRange] = useState<IsoRange>({});

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const q = data.get("q");
    const select = form.elements.namedItem("city") as HTMLSelectElement;
    let city: City | "" = citySchema.safeParse(select.value).data ?? "";

    if (select.selectedOptions[0]?.hasAttribute("data-near")) {
      setLocating(true);
      city = await findNearMe();
      setLocating(false);
      /* Show the result: the city found, or "All of Norway" (index 1) as the fallback. */
      if (city === "") select.selectedIndex = 1;
      else select.value = city;
    }
    router.push(searchUrl(typeof q === "string" ? q : "", city, range));
  }

  return (
    <form
      action="/events"
      method="get"
      role="search"
      onSubmit={(event) => void handleSubmit(event)}
      className="mx-auto flex w-full max-w-[840px] flex-col gap-2 rounded-card bg-white p-2 text-left sm:flex-row sm:flex-wrap sm:items-center lg:flex-nowrap"
    >
      <div className="relative flex flex-1 items-center sm:basis-full lg:basis-0">
        <label htmlFor="hero-q" className="sr-only">
          Search events
        </label>
        <SearchIcon aria-hidden className="pointer-events-none absolute left-3 size-4 text-blue-dark" />
        <Input
          id="hero-q"
          name="q"
          type="search"
          placeholder="Search events, artists, venues…"
          className="h-11 rounded-control border-0 pl-9 text-base text-primary placeholder:text-muted md:text-base"
        />
      </div>
      <LocationSelect disabled={locating} />
      <div className="sm:w-48 sm:border-l sm:border-gray-200">
        <DateRangePicker label="Date" value={range} onChange={setRange} disabled={locating} />
      </div>
      <Button
        type="submit"
        disabled={locating}
        className="h-11 rounded-control px-6 text-base font-semibold sm:flex-1 lg:flex-none"
      >
        {locating ? "Locating…" : "Search"}
      </Button>
    </form>
  );
}
