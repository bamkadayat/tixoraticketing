import type { Ticket } from "@tixora/shared";

/* "2 General · 1 VIP" (mockup 08), tiers in the order the tickets list them. */
export function tierSummary(tickets: Ticket[]): string {
  const counts = new Map<string, number>();
  for (const ticket of tickets) counts.set(ticket.tierName, (counts.get(ticket.tierName) ?? 0) + 1);
  return [...counts].map(([name, count]) => `${String(count)} ${name}`).join(" · ");
}
