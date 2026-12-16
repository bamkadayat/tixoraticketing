import type { Event, EventStatus } from "@tixora/shared";
import { formatDateTime } from "@/lib/format";

type Reason = (event: Event) => string | null;

/* Why Get tickets is unavailable, shown as visible text (F3-AC1); null when tickets are on sale.
   "Not on sale yet" is a scheduled event; it opens at its publish time (Q-033), in Oslo time. */
const reasons: Record<EventStatus, Reason> = {
  on_sale: () => null,
  sold_out: () => "Sold out",
  paused: () => "Sales are paused",
  ended: () => "This event has ended",
  draft: () => "Not on sale yet",
  scheduled: ({ publishedAt, timeZone }) =>
    publishedAt === undefined ? "Not on sale yet" : `On sale ${formatDateTime(publishedAt, timeZone)}`,
};

export const unavailableReason = (event: Event): string | null => reasons[event.status](event);
