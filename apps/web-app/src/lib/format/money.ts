import type { Event, Money } from "@tixora/shared";

const whole = new Intl.NumberFormat("nb-NO", { maximumFractionDigits: 0 });
const withOre = new Intl.NumberFormat("nb-NO", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/* { amount: 39500, currency: "NOK" } → "NOK 395". Norwegian digit grouping ("NOK 184 300"); øre only
   when not zero ("NOK 395,50"). A no-break space keeps "NOK" and the number on one line (Q-006, Q-011). */
export function formatMoney(money: Money): string {
  const value = money.amount / 100;
  const number = money.amount % 100 === 0 ? whole.format(value) : withOre.format(value);
  return `${money.currency}\u00a0${number}`;
}

/* The card's price (mockups 01, 02): "From NOK 290" when tiers differ, "NOK 200" with one price,
   "Free" at 0 ("From free" next to paid tiers). Event tiers always share the event's currency (Q-006). */
export function formatPriceFrom(event: Pick<Event, "tiers">): string {
  const amounts = event.tiers.map((tier) => tier.price.amount);
  const lowest = Math.min(...amounts);
  const cheapest = event.tiers.find((tier) => tier.price.amount === lowest);
  if (cheapest === undefined) return "";
  const price = lowest === 0 ? "free" : formatMoney(cheapest.price);
  if (new Set(amounts).size > 1) return `From ${price}`;
  return lowest === 0 ? "Free" : price;
}
