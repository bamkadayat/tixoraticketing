import type { Order, OrderStatus } from "@tixora/shared";
import type { CheckoutStep } from "@/features/checkout/load-checkout";

/* One title per step: the centred h1 and the page title (Q-042). */
export const stepTitles: Record<CheckoutStep, string> = {
  tickets: "Select tickets",
  pay: "Review and pay",
  done: "Order confirmation",
};

/* The confirmation step's h1 follows the order (F4-AC7); its page title stays "Order confirmation". */
const doneTitles: Record<OrderStatus, string> = {
  pending_payment: "Confirming your payment",
  paid: "Confirming your payment",
  confirmed: "Purchase confirmed!",
  failed: "Payment failed",
  expired: "Payment not completed",
};

export const headingOf = (step: CheckoutStep, order: Order | null): string =>
  order === null ? stepTitles[step] : doneTitles[order.status];

export const isStep = (value: unknown): value is CheckoutStep =>
  value === "tickets" || value === "pay" || value === "done";
