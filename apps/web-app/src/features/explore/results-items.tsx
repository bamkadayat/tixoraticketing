import type { Event } from "@tixora/shared";
import { TicketCard } from "@/components/common/ticket-card";
import { EventListCard } from "@/features/explore/event-list-card";
import type { ExploreQuery } from "@/features/explore/explore-url";

type ResultsItemsProps = { items: Event[]; view: ExploreQuery["view"] };

/* 1, 2 and 3 columns at 360, 768 and 1280px (F2-AC7). Three columns wait for 1280px: next to the
   sidebar the results are too narrow for them at 1024px. lg:grid-cols-2 overrides LoadingGrid's own
   three columns. */
export const gridColumns = "sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3";

/* The calendar is #102; until then view=calendar shows the grid and says so. */
export function ResultsItems({ items, view }: ResultsItemsProps) {
  if (view === "list") {
    return (
      <ul className="grid gap-6">
        {items.map((event) => (
          <li key={event.id} className="grid">
            <EventListCard event={event} />
          </li>
        ))}
      </ul>
    );
  }
  return (
    <>
      {view === "calendar" ? (
        <p className="mb-4 text-muted">The calendar view is coming soon. Showing events as a grid.</p>
      ) : null}
      <ul className={`grid gap-6 ${gridColumns}`}>
        {items.map((event) => (
          <li key={event.id} className="grid">
            <TicketCard event={event} />
          </li>
        ))}
      </ul>
    </>
  );
}
