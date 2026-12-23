import { Prisma, type Db } from "@tixora/db";
import type { Event, Order, Page, PageQuery, Ticket } from "@tixora/shared";
import { decodeCursor, encodeCursor } from "../events/cursor.ts";
import { eventSelect, toEvent } from "../events/event-shape.ts";

/* What My tickets shows per order (F5): the web app's TicketOrder. Not in @tixora/shared yet. */
type TicketOrder = { order: Order; event: Event; tickets: Ticket[] };

/* The orders' own columns, their event and their tickets; Prisma loads each relation with one IN query. */
const orderSelect = {
  id: true,
  status: true,
  currency: true,
  feeAmount: true,
  totalAmount: true,
  createdAt: true,
  eventDate: { select: { id: true, event: { select: eventSelect } } },
  lines: { orderBy: { ticketTierId: "asc" }, select: { ticketTierId: true, quantity: true } },
  tickets: {
    orderBy: [{ ticketTierId: "asc" }, { seatNumber: "asc" }],
    select: {
      id: true,
      code: true,
      holderName: true,
      status: true,
      usedAt: true,
      ticketTier: { select: { name: true } },
    },
  },
} satisfies Prisma.OrderSelect;

type OrderRow = Prisma.OrderGetPayload<{ select: typeof orderSelect }>;

const toTicketOrder = (row: OrderRow): TicketOrder => ({
  order: {
    id: row.id,
    eventId: row.eventDate.event.id,
    dateId: row.eventDate.id,
    lines: row.lines.map((l) => ({ tierId: l.ticketTierId, quantity: l.quantity })),
    total: { amount: row.totalAmount, currency: row.currency },
    fee: { amount: row.feeAmount, currency: row.currency },
    status: row.status,
    createdAt: row.createdAt.toISOString(),
  },
  event: toEvent(row.eventDate.event),
  tickets: row.tickets.map((t) => ({
    id: t.id,
    orderId: row.id,
    code: t.code,
    tierName: t.ticketTier.name,
    holderName: t.holderName,
    status: t.status,
    ...(t.usedAt === null ? {} : { usedAt: t.usedAt.toISOString() }),
  })),
});

/* B6 item 8, Q-010, Q-045: the paid orders (tickets coming or issued) bought with the user's verified email,
   newest first. The user ID is in the WHERE clause (R-DB-4); keyset on orders (buyer_email, created_at, id).
   The cursor is the events' one with the date kind: the last order's created_at and ID. */
export async function listMyOrders(db: Db, userId: string, page: PageQuery): Promise<Page<TicketOrder>> {
  const after = page.cursor === undefined ? undefined : decodeCursor(page.cursor, "date");
  const keyset =
    after === undefined
      ? Prisma.empty
      : Prisma.sql`AND (o.created_at, o.id) < (${after.v}::timestamptz, ${after.id})`;
  const ids = await db.$queryRaw<{ id: string; created_at: Date }[]>`
    SELECT o.id, o.created_at FROM orders o
    WHERE o.buyer_email = (SELECT u.email FROM users u WHERE u.id = ${userId} AND u.email_verified_at IS NOT NULL)
      AND o.status IN ('paid', 'confirmed') ${keyset}
    ORDER BY o.created_at DESC, o.id DESC
    LIMIT ${page.limit + 1}`;
  const pageIds = ids.slice(0, page.limit);
  const rows = await db.order.findMany({
    where: { id: { in: pageIds.map((r) => r.id) } },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    select: orderSelect,
  });
  const last = pageIds.at(-1);
  const more = ids.length > page.limit && last !== undefined;
  return {
    items: rows.map(toTicketOrder),
    nextCursor: more ? encodeCursor({ s: "date", v: last.created_at.toISOString(), id: last.id }) : null,
  };
}
