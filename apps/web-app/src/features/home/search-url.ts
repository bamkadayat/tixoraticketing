import type { City } from "@tixora/shared";
import type { DateRange } from "@/features/home/date-range";

/* Explore URL for the hero search. Empty values are left out, so "All of Norway" and "Any date" with no
   text is just /events. */
export function searchUrl(q: string, city: City | "", range: DateRange | null = null): string {
  const params = new URLSearchParams();
  const text = q.trim();
  if (text !== "") params.set("q", text);
  if (city !== "") params.set("city", city);
  if (range !== null) {
    params.set("from", range.from);
    params.set("to", range.to);
  }
  const query = params.toString();
  return query === "" ? "/events" : `/events?${query}`;
}
