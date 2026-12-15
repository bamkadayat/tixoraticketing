import type { CheckInOutcome, CheckInResult, CheckInSummary } from "@tixora/shared";
import { events } from "./fixtures/events.ts";
import { findEvent } from "./holds.ts";
import { orders } from "./orders.ts";
import { failure } from "./respond.ts";

/* The signed-in organizer in the mock: Nordlys Events (mockup 09). */
export const ORGANIZER_ID = "org-nordlys";

type Recent = CheckInSummary["recent"][number];

/* Check-ins of fixture tickets that no order backs, and the recent list, as in mockup 11. */
const nattlys = events.find((e) => e.slug === "nattlys-trio-winter-session")?.id ?? "";
const earlier = new Map<string, number>([[nattlys, 96]]);
const log = new Map<string, Recent[]>([
  [
    nattlys,
    [
      { code: "TX-7K2P-91", outcome: "valid", at: "2027-01-16T18:41:00Z" },
      { code: "TX-3M8D-44", outcome: "valid", at: "2027-01-16T18:41:00Z" },
      { code: "TX-9QW2-07", outcome: "already_used", at: "2027-01-16T18:39:00Z" },
      { code: "TX-5TR4-62", outcome: "valid", at: "2027-01-16T18:38:00Z" },
    ],
  ],
]);

export function ownEvent(eventId: string) {
  const event = findEvent(eventId);
  if (event.organizerId !== ORGANIZER_ID) throw failure("FORBIDDEN", "This is not your event");
  return event;
}

const ticketsOf = (eventId: string) =>
  [...orders.values()].filter((r) => r.order.eventId === eventId && r.order.status === "confirmed");

export function summary(eventId: string): CheckInSummary {
  const event = ownEvent(eventId);
  const used = ticketsOf(eventId).flatMap((r) => r.tickets.filter((t) => t.status === "used")).length;
  return {
    checkedIn: (earlier.get(eventId) ?? 0) + used,
    total: event.tiers.reduce((sum, t) => sum + t.sold, 0),
    recent: log.get(eventId) ?? [],
  };
}

function remember(eventId: string, code: string, outcome: CheckInOutcome, at: string): void {
  log.set(eventId, [{ code, outcome, at }, ...(log.get(eventId) ?? [])].slice(0, 5));
}

/* A ticket works only once (F8). Codes are compared without spaces and case. */
export function checkIn(eventId: string, rawCode: string): CheckInResult {
  ownEvent(eventId);
  const code = rawCode.trim().toUpperCase();
  const now = new Date().toISOString();
  const record = [...orders.values()].find(
    (r) => r.order.status === "confirmed" && r.tickets.some((t) => t.code === code),
  );
  const ticket = record?.tickets.find((t) => t.code === code);
  let result: CheckInResult;
  if (record === undefined || ticket === undefined) {
    result = { code, outcome: "not_valid", ...counts(eventId) };
  } else if (record.order.eventId !== eventId) {
    result = {
      code,
      outcome: "wrong_event",
      eventTitle: findEvent(record.order.eventId).title,
      ...counts(eventId),
    };
  } else if (ticket.status === "used") {
    result = {
      code,
      outcome: "already_used",
      tierName: ticket.tierName,
      usedAt: ticket.usedAt ?? now,
      ...counts(eventId),
    };
  } else {
    ticket.status = "used";
    ticket.usedAt = now;
    result = { code, outcome: "valid", tierName: ticket.tierName, checkedInAt: now, ...counts(eventId) };
  }
  remember(eventId, code, result.outcome, now);
  return result;
}

function counts(eventId: string) {
  const { checkedIn, total } = summary(eventId);
  return { checkedIn, total };
}
