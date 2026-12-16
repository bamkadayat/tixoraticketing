import type { Event, Money } from "@tixora/shared";

type PriceFrom = { label: "Starting from" | "Price"; price: Money };

/* The cheapest tier, in the event's currency (F3-AC2). "Starting from" only when tier prices differ. */
export function priceFrom({ tiers }: Pick<Event, "tiers">): PriceFrom | null {
  const cheapest = tiers.reduce<Event["tiers"][number] | undefined>(
    (low, tier) => (low === undefined || tier.price.amount < low.price.amount ? tier : low),
    undefined,
  );
  if (cheapest === undefined) return null;
  const differ = new Set(tiers.map((t) => t.price.amount)).size > 1;
  return { label: differ ? "Starting from" : "Price", price: cheapest.price };
}
