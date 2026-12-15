import type { Attendee } from "@tixora/shared";
import type { OrderRecord } from "../orders.ts";
import { issueTickets } from "../tickets.ts";
import { events } from "./events.ts";

const ingrid: Attendee = { name: "Ingrid Solberg", email: "ingrid@example.com" };

/* Confirmed orders the attendee already has, so My tickets is not empty. [tier index, quantity] */
function seed(id: string, slug: string, lines: [number, number][], createdAt: string, used = 0): OrderRecord {
  const event = events.find((e) => e.slug === slug);
  const date = event?.dates[0];
  if (event === undefined || date === undefined) throw new Error(`Unknown fixture event ${slug}`);
  const orderLines = lines.map(([tier, quantity]) => ({ tierId: event.tiers[tier]?.id ?? "", quantity }));
  const count = orderLines.reduce((sum, l) => sum + l.quantity, 0);
  const tierTotal = orderLines.reduce(
    (sum, l) => sum + (event.tiers.find((t) => t.id === l.tierId)?.price.amount ?? 0) * l.quantity,
    0,
  );
  const order: OrderRecord["order"] = {
    id,
    eventId: event.id,
    dateId: date.id,
    lines: orderLines,
    total: { amount: tierTotal + count * 2500, currency: "NOK" },
    fee: { amount: count * 2500, currency: "NOK" },
    status: "confirmed",
    createdAt,
  };
  const tierName = (tierId: string) => event.tiers.find((t) => t.id === tierId)?.name ?? "Ticket";
  const tickets = issueTickets(order, tierName, ingrid.name).map((t, i) =>
    i < used ? { ...t, status: "used" as const, usedAt: date.startsAt } : t,
  );
  return { order, attendee: ingrid, tickets };
}

export const seededOrders: OrderRecord[] = [
  seed("TX-48197", "nattlys-trio-winter-session", [[0, 2]], "2026-12-01T10:12:00Z"),
  seed(
    "TX-48203",
    "winter-light-festival",
    [
      [1, 2],
      [2, 1],
    ],
    "2026-12-03T18:40:00Z",
  ),
  seed("TX-48166", "autumn-readings", [[0, 2]], "2026-10-28T09:05:00Z", 1),
];
