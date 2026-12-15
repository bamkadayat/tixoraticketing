import type { Money } from "@tixora/shared";

const whole = new Intl.NumberFormat("nb-NO", { maximumFractionDigits: 0 });
const withOre = new Intl.NumberFormat("nb-NO", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/* { amount: 39500, currency: "NOK" } → "NOK 395". Norwegian digit grouping ("NOK 184 300"); øre only
   when not zero ("NOK 395,50"). A no-break space keeps "NOK" and the number on one line (Q-006, Q-011). */
export function formatMoney(money: Money): string {
  const value = money.amount / 100;
  const number = money.amount % 100 === 0 ? whole.format(value) : withOre.format(value);
  return `${money.currency}\u00a0${number}`;
}
