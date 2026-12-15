import type { Category, EventStatus, OrderStatus } from "@tixora/shared";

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

/* One category list everywhere (Q-023). */
const categoryLabels: Record<Category, string> = {
  concert: "Concert",
  club_night: "Club night",
  festival: "Festival",
  conference: "Conference",
  arts_culture: "Arts and culture",
  food_drink: "Food and drink",
};

export const categoryLabel = (category: Category): string => categoryLabels[category];
export const orderStatusLabel = (status: OrderStatus): string => orderLabels[status];
export const eventStatusLabel = (status: EventStatus): string => eventLabels[status];
