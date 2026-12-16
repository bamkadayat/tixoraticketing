import type { CheckoutStep } from "@/features/checkout/load-checkout";

/* One title per step: the centred h1 and the page title (Q-042). */
export const stepTitles: Record<CheckoutStep, string> = {
  tickets: "Select tickets",
  pay: "Review and pay",
  done: "Order confirmation",
};

export const isStep = (value: unknown): value is CheckoutStep =>
  value === "tickets" || value === "pay" || value === "done";
