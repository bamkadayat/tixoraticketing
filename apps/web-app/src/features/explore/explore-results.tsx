import Link from "next/link";
import type { EventFilters } from "@tixora/shared";
import { EmptyState } from "@/components/common/empty-state";
import { TicketCard } from "@/components/common/ticket-card";
import { api } from "@/lib/api";
import { exploreHref, filterEntries } from "@/features/explore/explore-url";

type ExploreResultsProps = { filters: EventFilters };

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
  const { items, nextCursor } = await api.listEvents({ ...filters, limit: PAGE_SIZE });
  const { sort, ...rest } = filters;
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
                href={exploreHref({ sort })}
                className="font-semibold text-blue-dark underline underline-offset-4"
              >
                Clear filters
              </Link>
            ),
          })}
        />
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((event) => (
            <li key={event.id} className="grid">
              <TicketCard event={event} />
            </li>
          ))}
        </ul>
      )}
      {nextCursor === null ? null : (
        <p className="mt-6 text-center text-muted">Narrow your search to see more.</p>
      )}
    </>
  );
}
