import type { EventStatus, OrganizerStats } from "@tixora/shared";
import type { OrganizerApi } from "../types.ts";
import { ORGANIZER_ID, checkIn, summary } from "./checkin.ts";
import { events } from "./fixtures/events.ts";
import { once } from "./idempotency.ts";
import { respond } from "./respond.ts";

const active: EventStatus[] = ["on_sale", "sold_out", "paused"];
const osloDay = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Oslo" });
/* Revenue per day for the last 7 days, in NOK (mockup 09). The mock keeps no sales history. */
const week = [18_000, 22_000, 20_000, 27_000, 31_000, 38_000, 29_000];

const mine = () => events.filter((e) => e.organizerId === ORGANIZER_ID);

function stats(): OrganizerStats {
  const tiers = mine().flatMap((e) => e.tiers);
  const byName = new Map<string, number>();
  for (const t of tiers) byName.set(t.name, (byName.get(t.name) ?? 0) + t.sold);
  const today = Date.now();
  return {
    revenue: { amount: tiers.reduce((sum, t) => sum + t.sold * t.price.amount, 0), currency: "NOK" },
    ticketsSold: tiers.reduce((sum, t) => sum + t.sold, 0),
    activeEvents: mine().filter((e) => active.includes(e.status)).length,
    /* Changes and the check-in rate are fixed: the mock has no previous period. */
    revenueChangePercent: 12.4,
    ticketsSoldChangePercent: 8.2,
    activeEventsChange: 2,
    checkInRatePercent: 94,
    checkInRateChangePoints: 3,
    revenueByDay: week.map((nok, i) => ({
      date: osloDay.format(new Date(today - (6 - i) * 86_400_000)),
      revenue: { amount: nok * 100, currency: "NOK" },
    })),
    ticketTypes: [...byName].map(([name, sold]) => ({ name, sold })),
  };
}

export const organizerApi: OrganizerApi = {
  getOrganizerStats: () => respond(stats),
  listOrganizerEvents: () => respond(mine),
  checkInTicket: (eventId, code, key) => respond(() => once(key, () => checkIn(eventId, code))),
  getCheckInSummary: (eventId) => respond(() => summary(eventId)),
};
