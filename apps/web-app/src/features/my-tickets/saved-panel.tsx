import type { Event } from "@tixora/shared";
import { EmptyState } from "@/components/common/empty-state";
import { TicketCard } from "@/components/common/ticket-card";
import { ExploreLink } from "@/features/my-tickets/explore-link";

type SavedPanelProps = { events: Event[] };

/* Saved events as ticket cards that link to their event pages (F5-AC4), or the tab's empty state (F5-AC5). */
export function SavedPanel({ events }: SavedPanelProps) {
  if (events.length === 0) {
    return (
      <EmptyState
        title="No saved events yet"
        description="Tap the heart on an event to keep it here."
        action={<ExploreLink />}
      />
    );
  }
  return (
    <>
      {/* The cards' titles are h3, under the page's h1 (R-A11Y-1). */}
      <h2 className="sr-only">Saved events</h2>
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {events.map((event) => (
          <li key={event.id}>
            <TicketCard event={event} />
          </li>
        ))}
      </ul>
    </>
  );
}
