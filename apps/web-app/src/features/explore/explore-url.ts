import { eventFiltersSchema, type EventFilters } from "@tixora/shared";

type SearchParams = Record<string, string | string[] | undefined>;

/* Every Explore URL is read here. A repeated key uses its first value. A value that fails the schema
   (e.g. ?category=foo) is dropped on its own, so the other filters still apply. */
export function parseExploreUrl(raw: SearchParams): EventFilters {
  const params: Record<string, string> = {};
  for (const [key, value] of Object.entries(raw)) {
    const first = Array.isArray(value) ? value[0] : value;
    if (first !== undefined) params[key] = first;
  }
  const parsed = eventFiltersSchema.safeParse(params);
  if (parsed.success) return parsed.data;
  const invalid = new Set(parsed.error.issues.map((issue) => String(issue.path[0])));
  return eventFiltersSchema.parse(
    Object.fromEntries(Object.entries(params).filter(([key]) => !invalid.has(key))),
  );
}

/* The filters that are set, as URL values. The default sort and unset values are left out. */
export function filterEntries(filters: Partial<EventFilters>): [string, string][] {
  return Object.entries(filters).flatMap(([key, value]): [string, string][] =>
    value === undefined || value === false || (key === "sort" && value === "date")
      ? []
      : [[key, String(value)]],
  );
}

/* Every Explore URL is built here. */
export function exploreHref(filters: Partial<EventFilters>): string {
  const query = new URLSearchParams(filterEntries(filters)).toString();
  return query === "" ? "/events" : `/events?${query}`;
}
