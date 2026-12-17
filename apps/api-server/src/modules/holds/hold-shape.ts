import type { Db } from "@tixora/db";
import type { Hold } from "@tixora/shared";

/* The hold as stored, with whether it is still usable. */
export type StoredHold = { hold: Hold; active: boolean };

const iso = (date: Date) => date.toISOString();

export async function findHold(db: Db, id: string): Promise<StoredHold | null> {
  const row = await db.hold.findUnique({
    where: { id },
    select: {
      id: true,
      status: true,
      feeAmount: true,
      expiresAt: true,
      eventDate: { select: { id: true, eventId: true } },
      lines: { orderBy: { ticketTierId: "asc" }, select: { ticketTierId: true, quantity: true } },
    },
  });
  if (row === null) return null;
  const hold: Hold = {
    id: row.id,
    eventId: row.eventDate.eventId,
    dateId: row.eventDate.id,
    lines: row.lines.map((l) => ({ tierId: l.ticketTierId, quantity: l.quantity })),
    fee: { amount: row.feeAmount, currency: "NOK" },
    expiresAt: iso(row.expiresAt),
  };
  return { hold, active: row.status === "active" && row.expiresAt > new Date() };
}
