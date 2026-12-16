import type { Event, EventStatus } from "@tixora/shared";
import type { EventQuery, EventsApi } from "../types.ts";
import { events } from "./fixtures/events.ts";
import { organizers } from "./fixtures/organizers.ts";
import { notFound, respond } from "./respond.ts";

/* Explore shows only events people can buy or have just sold out. */
const listed: EventStatus[] = ["on_sale", "sold_out"];
/* A few events start saved on the server, which renders My tickets, so the Saved tab shows cards
   (mockup 08). The browser's copy starts empty: its hearts start unsaved, so a first click must save.
   The two copies meet once a real session exists (M5). */
export const saved = new Set<string>(typeof window === "undefined" ? ["e8", "e9", "e11", "e12"] : []);
const osloDay = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Oslo" });

const cheapest = (e: Event) => Math.min(...e.tiers.map((t) => t.price.amount));
const sold = (e: Event) => e.tiers.reduce((sum, t) => sum + t.sold, 0);
const firstStart = (e: Event) => e.dates[0]?.startsAt ?? "";
/* Dates compare as Oslo calendar days (YYYY-MM-DD), so 00:30 Oslo time is the right day. */
const days = (e: Event) => e.dates.map((d) => osloDay.format(new Date(d.startsAt)));

function matches(e: Event, q: EventQuery): boolean {
  const text = q.q?.toLowerCase();
  const haystack = `${e.title} ${e.genre ?? ""} ${e.venue.name}`.toLowerCase();
  const a = e.venue.accessibility;
  return (
    (text === undefined || haystack.includes(text)) &&
    (q.category === undefined || e.category === q.category) &&
    (q.city === undefined || e.venue.city === q.city) &&
    days(e).some((d) => (q.from === undefined || d >= q.from) && (q.to === undefined || d <= q.to)) &&
    (q.maxPrice === undefined || cheapest(e) <= q.maxPrice) &&
    (q.stepFree !== true || a.stepFree) &&
    (q.hearingLoop !== true || a.hearingLoop) &&
    (q.quiet !== true || a.quietZone)
  );
}

const sorters = {
  date: (a: Event, b: Event) => firstStart(a).localeCompare(firstStart(b)),
  price: (a: Event, b: Event) => cheapest(a) - cheapest(b),
  popularity: (a: Event, b: Event) => sold(b) - sold(a),
};

export const eventsApi: EventsApi = {
  listEvents: (query) =>
    respond(() => {
      const found = events
        .filter((e) => listed.includes(e.status) && matches(e, query))
        .sort(sorters[query.sort ?? "date"]);
      const start = Number(query.cursor ?? 0);
      const end = start + (query.limit ?? 20);
      return { items: found.slice(start, end), nextCursor: end < found.length ? String(end) : null };
    }),
  getEvent: (idOrSlug) =>
    respond(() => {
      const found = events.find((e) => e.id === idOrSlug || e.slug === idOrSlug);
      if (found === undefined) throw notFound("Event");
      return found;
    }),
  getOrganizer: (id) =>
    respond(() => {
      const found = organizers.find((o) => o.id === id);
      if (found === undefined) throw notFound("Organizer");
      return found;
    }),
  toggleSaved: (eventId) =>
    respond(() => {
      if (!events.some((e) => e.id === eventId)) throw notFound("Event");
      const nowSaved = !saved.delete(eventId);
      if (nowSaved) saved.add(eventId);
      return { saved: nowSaved };
    }),
};
