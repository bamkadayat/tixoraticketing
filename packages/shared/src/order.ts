import { z } from "zod";
import { pageSchema } from "./api.ts";
import { isoDateTime, moneySchema, roleSchema } from "./common.ts";
import { eventSchema } from "./event.ts";

export const userSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.email(),
  role: roleSchema,
  loginMethods: z.array(z.enum(["google", "email"])),
});
export type User = z.infer<typeof userSchema>;

/* The buyer's details at checkout. Guests can buy; the order belongs to this email (Q-010). */
export const attendeeSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.email().max(254),
  phone: z.string().trim().min(1).max(30).optional(),
});
export type Attendee = z.infer<typeof attendeeSchema>;

export const orderLineSchema = z.object({
  tierId: z.string(),
  quantity: z.int().positive(),
});
export type OrderLine = z.infer<typeof orderLineSchema>;

export const MAX_TICKETS_PER_ORDER = 6;

/* What the API prices for a quote, and later holds: up to 6 tickets, one line per tier (Q-049). */
export const quoteRequestSchema = z.object({
  eventId: z.string().min(1).max(64),
  dateId: z.string().min(1).max(64),
  lines: z
    .array(orderLineSchema.extend({ tierId: z.string().min(1).max(64) }))
    .min(1)
    .refine((lines) => new Set(lines.map((l) => l.tierId)).size === lines.length, "Each tier appears once")
    .refine(
      (lines) => lines.reduce((n, l) => n + l.quantity, 0) <= MAX_TICKETS_PER_ORDER,
      "At most 6 tickets",
    ),
});
export type QuoteRequest = z.infer<typeof quoteRequestSchema>;

/* The cart's price before a hold exists; the fee comes from the API, not the UI (Q-022, Q-041). */
export const quoteSchema = z.object({ subtotal: moneySchema, fee: moneySchema, total: moneySchema });
export type Quote = z.infer<typeof quoteSchema>;

/* Tickets reserved for one buyer for 30 minutes; the fee comes from the API (Q-007, Q-022). */
export const holdSchema = z.object({
  id: z.string(),
  eventId: z.string(),
  dateId: z.string(),
  lines: z.array(orderLineSchema).min(1),
  fee: moneySchema,
  expiresAt: isoDateTime,
});
export type Hold = z.infer<typeof holdSchema>;

export const orderStatusSchema = z.enum(["pending_payment", "paid", "confirmed", "failed", "expired"]);
export type OrderStatus = z.infer<typeof orderStatusSchema>;

export const orderSchema = z.object({
  id: z.string(),
  eventId: z.string(),
  dateId: z.string(),
  lines: z.array(orderLineSchema).min(1),
  total: moneySchema,
  fee: moneySchema,
  status: orderStatusSchema,
  createdAt: isoDateTime,
});
export type Order = z.infer<typeof orderSchema>;

/* POST /orders: pay for an active hold; amounts come from the database, never the request (Q-001, Q-051). */
export const createOrderRequestSchema = z.object({
  holdId: z.string().min(1).max(64),
  attendee: attendeeSchema,
});
export type CreateOrderRequest = z.infer<typeof createOrderRequestSchema>;

/* The order starts as pending_payment; the buyer pays at checkoutUrl (Q-001). */
export const createdOrderSchema = z.object({ order: orderSchema, checkoutUrl: z.string().min(1) });
export type CreatedOrder = z.infer<typeof createdOrderSchema>;

export const ticketSchema = z.object({
  id: z.string(),
  orderId: z.string(),
  code: z.string(),
  tierName: z.string(),
  holderName: z.string(),
  status: z.enum(["valid", "used"]),
  usedAt: isoDateTime.optional(),
});
export type Ticket = z.infer<typeof ticketSchema>;

/* One paid order in My tickets with its event and tickets: an item of GET /me/orders (B6 item 8, Q-045). */
export const ticketOrderSchema = z.object({
  order: orderSchema,
  event: eventSchema,
  tickets: z.array(ticketSchema),
});
export type TicketOrder = z.infer<typeof ticketOrderSchema>;

/* GET /me/orders: the buyer's paid orders, newest first, keyset-paginated (Q-004, Q-010). */
export const ticketOrderPageSchema = pageSchema(ticketOrderSchema);
