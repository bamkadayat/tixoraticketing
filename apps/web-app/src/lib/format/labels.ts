import type { EventStatus, OrderStatus } from "@tixora/shared";

const orderLabels: Record<OrderStatus, string> = {
  pending_payment: "Awaiting payment",
  paid: "Paid",
  confirmed: "Confirmed",
  failed: "Payment failed",
  expired: "Expired",
};

const eventLabels: Record<EventStatus, string> = {
  draft: "Draft",
  scheduled: "Scheduled",
  on_sale: "On sale",
  paused: "Paused",
  sold_out: "Sold out",
  ended: "Ended",
};

export const orderStatusLabel = (status: OrderStatus): string => orderLabels[status];
export const eventStatusLabel = (status: EventStatus): string => eventLabels[status];
