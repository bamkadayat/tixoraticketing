import Link from "next/link";
import { EmptyState } from "@/components/common/empty-state";
import { api } from "@/lib/api";
import { CalendarResults } from "@/features/explore/calendar-results";
import { exploreHref, filterEntries, type ExploreQuery } from "@/features/explore/explore-url";
import { ResultsItems } from "@/features/explore/results-items";

type ExploreResultsProps = { filters: ExploreQuery };

/* Divides evenly into 1, 2 and 3 columns. */
const PAGE_SIZE = 24;

/* The API has no total (Q-004), so the count is exact only when everything fits on one page. */
function countText(count: number, more: boolean): string {
  if (count === 0) return "No events found";
  if (more) return `Showing the first ${String(count)} events`;
  return `Showing ${String(count)} ${count === 1 ? "event" : "events"}`;
}

/* The count is a polite live region (F2-AC5). It stays the same element when the URL changes, because
   navigations keep the old results on screen until the new ones arrive, so the new text is announced. */
export async function ExploreResults({ filters }: ExploreResultsProps) {
  if (filters.view === "calendar") return <CalendarResults filters={filters} />;
  const { view, ...apiFilters } = filters;
  const { items, nextCursor } = await api.listEvents({ ...apiFilters, limit: PAGE_SIZE });
  const { sort, ...rest } = apiFilters;
  const hasFilters = filterEntries(rest).length > 0;
  return (
    <>
      <p role="status" className="mb-4 font-heading text-xl font-bold">
        {countText(items.length, nextCursor !== null)}
      </p>
      {items.length === 0 ? (
        <EmptyState
          headingLevel="h3"
          title="No events match your search"
          {...(hasFilters && {
            description: "Try other words, or clear the filters to see every event.",
            action: (
              <Link
                href={exploreHref(view === undefined ? { sort } : { sort, view })}
                className="font-semibold text-blue-dark underline underline-offset-4"
              >
                Clear filters
              </Link>
            ),
          })}
        />
      ) : (
        <ResultsItems items={items} view={view} />
      )}
      {nextCursor === null ? null : (
        <p className="mt-6 text-center text-muted">Narrow your search to see more.</p>
      )}
    </>
  );
}
