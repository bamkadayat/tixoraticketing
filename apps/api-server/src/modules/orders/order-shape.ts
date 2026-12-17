import type { Db, Prisma } from "@tixora/db";
import type { Order } from "@tixora/shared";
import type { CheckoutOrder } from "../payments/checkout.ts";

/* Q-051: Checkout and the hold expire 35 minutes after the order: Stripe's minimum of 30 plus 5 to retry. */
export const checkoutExpiry = (createdAt: Date) => new Date(createdAt.getTime() + 35 * 60_000);

/* The order as the API returns it, plus what its Checkout session needs; one query (R-DB-7). */
const orderSelect = {
  id: true,
  holdId: true,
  status: true,
  currency: true,
  feeAmount: true,
  totalAmount: true,
  buyerEmail: true,
  checkoutUrl: true,
  createdAt: true,
  eventDate: { select: { id: true, event: { select: { id: true, slug: true, title: true } } } },
  lines: {
    orderBy: { ticketTierId: "asc" },
    select: {
      ticketTierId: true,
      quantity: true,
      unitPriceAmount: true,
      ticketTier: { select: { name: true } },
    },
  },
} satisfies Prisma.OrderSelect;

export type OrderRow = Prisma.OrderGetPayload<{ select: typeof orderSelect }>;

export const findOrder = (db: Db, id: string) => db.order.findUnique({ where: { id }, select: orderSelect });

export const toOrder = (row: OrderRow): Order => ({
  id: row.id,
  eventId: row.eventDate.event.id,
  dateId: row.eventDate.id,
  lines: row.lines.map((l) => ({ tierId: l.ticketTierId, quantity: l.quantity })),
  total: { amount: row.totalAmount, currency: row.currency },
  fee: { amount: row.feeAmount, currency: row.currency },
  status: row.status,
  createdAt: row.createdAt.toISOString(),
});

export const toCheckout = (row: OrderRow): CheckoutOrder => ({
  id: row.id,
  holdId: row.holdId,
  slug: row.eventDate.event.slug,
  title: row.eventDate.event.title,
  buyerEmail: row.buyerEmail,
  feeAmount: row.feeAmount,
  expiresAt: checkoutExpiry(row.createdAt),
  lines: row.lines.map((l) => ({
    tierName: l.ticketTier.name,
    unitPriceAmount: l.unitPriceAmount,
    quantity: l.quantity,
  })),
});
