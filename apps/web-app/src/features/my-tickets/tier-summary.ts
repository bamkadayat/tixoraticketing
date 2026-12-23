import type { Ticket } from "@tixora/shared";

/* "2 Festival pass · 1 VIP", tiers in the order the tickets list them. One tier shows only its name
   ("General"), as the count sits right above it (#306). */
export function tierSummary(tickets: Ticket[]): string {
  const counts = new Map<string, number>();
  for (const ticket of tickets) counts.set(ticket.tierName, (counts.get(ticket.tierName) ?? 0) + 1);
  if (counts.size === 1) return [...counts.keys()].join("");
  return [...counts].map(([name, count]) => `${String(count)} ${name}`).join(" · ");
}
