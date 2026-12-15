import type { Event } from "@tixora/shared";

export type EventBadge = "Few left" | "New";
export type TierAccent = "blue-dark" | "amber" | "primary" | "sky";

const NEW_FOR_MS = 7 * 86_400_000;
const accents: TierAccent[] = ["blue-dark", "amber", "primary", "sky"];

/* Computed, never stored (Q-026). "Few left": under 10% of all tickets remain, but not none
   (that is "Sold out"). "New": published in the last 7 days, not a future publish time. */
export function eventBadges(event: Event, now: number = Date.now()): EventBadge[] {
  const total = event.tiers.reduce((sum, t) => sum + t.quantity, 0);
  const left = event.tiers.reduce((sum, t) => sum + t.quantity - t.sold, 0);
  const published = event.publishedAt === undefined ? Number.NaN : Date.parse(event.publishedAt);
  const badges: EventBadge[] = [];
  if (left > 0 && left < total * 0.1) badges.push("Few left");
  if (published <= now && now - published < NEW_FOR_MS) badges.push("New");
  return badges;
}

/* One fixed token order for tier colors everywhere: checkout bars and the dashboard donut (Q-026). */
export const tierAccent = (index: number): TierAccent => accents[index % accents.length] ?? "blue-dark";
