import type { City } from "@tixora/shared";

/* Explore URL for the hero search. Empty values are left out, so "All of Norway" with no text is just /events. */
export function searchUrl(q: string, city: City | ""): string {
  const params = new URLSearchParams();
  const text = q.trim();
  if (text !== "") params.set("q", text);
  if (city !== "") params.set("city", city);
  const query = params.toString();
  return query === "" ? "/events" : `/events?${query}`;
}
