import type { City } from "@tixora/shared";
import type { IsoRange } from "@/components/common/date-range-values";

/* Explore URL for the hero search. Empty values are left out, so "All of Norway" and "Any date" with no
   text is just /events. A single picked day is both `from` and `to`. */
export function searchUrl(q: string, city: City | "", range: IsoRange = {}): string {
  const params = new URLSearchParams();
  const text = q.trim();
  if (text !== "") params.set("q", text);
  if (city !== "") params.set("city", city);
  if (range.from !== undefined) {
    params.set("from", range.from);
    params.set("to", range.to ?? range.from);
  }
  const query = params.toString();
  return query === "" ? "/events" : `/events?${query}`;
}
