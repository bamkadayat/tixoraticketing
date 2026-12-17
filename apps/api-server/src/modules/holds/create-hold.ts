import { createHash } from "node:crypto";
import { releaseExpiredHolds, type Db } from "@tixora/db";
import type { QuoteRequest } from "@tixora/shared";
import { ApiError } from "../../middleware/errors.ts";
import { priceCart } from "../events/quote.ts";

type Tx = Parameters<Parameters<Db["$transaction"]>[0]>[0];
export type CreatedHold = { holdId: string; replayed: boolean };

/* The same cart always hashes the same, whatever the order of its lines (Q-003). */
function requestHash(request: QuoteRequest): string {
  const lines = [...request.lines].sort((a, b) => a.tierId.localeCompare(b.tierId));
  const canonical = { eventId: request.eventId, dateId: request.dateId, lines };
  return createHash("sha256").update(JSON.stringify(canonical)).digest("hex");
}

/* Claims the key, or finds the hold an earlier request with this key made. A second request with the same key
   waits here until the first commits (then replays its hold) or rolls back (then claims the key itself). */
async function claimKey(tx: Tx, key: string, hash: string): Promise<string | null> {
  const claimed = await tx.$queryRaw<{ key: string }[]>`
    INSERT INTO idempotency_keys (scope, key, request_hash) VALUES ('create_hold', ${key}, ${hash})
    ON CONFLICT DO NOTHING RETURNING key`;
  if (claimed.length > 0) return null;
  const stored = await tx.idempotencyKey.findUnique({
    where: { scope_key: { scope: "create_hold", key } },
    select: { requestHash: true, resourceId: true },
  });
  if (stored?.requestHash !== hash || stored.resourceId === null) {
    throw new ApiError("CONFLICT", "This Idempotency-Key was used for a different request");
  }
  return stored.resourceId;
}

/* ADR-002: one atomic statement per line. Lines go in tier order, so two holds always lock stock rows in the
   same order and never deadlock. Any line that can't be taken rolls the whole hold back. */
async function takeStock(tx: Tx, request: QuoteRequest): Promise<void> {
  const lines = [...request.lines].sort((a, b) => a.tierId.localeCompare(b.tierId));
  for (const line of lines) {
    const taken = await tx.$executeRaw`
      UPDATE stock SET remaining = remaining - ${line.quantity}
      WHERE event_date_id = ${request.dateId} AND ticket_tier_id = ${line.tierId} AND remaining >= ${line.quantity}`;
    if (taken === 0) {
      throw new ApiError("SOLD_OUT", "Not enough tickets left for this tier", { tierId: line.tierId });
    }
  }
}

/* Q-003, Q-007: one short transaction, database only (R-DB-12). The hold expires 30 minutes after creation,
   by the database's clock, the same clock every expiry check uses. */
export async function createHold(db: Db, request: QuoteRequest, key: string): Promise<CreatedHold> {
  const { quote, onSale } = await priceCart(db, request);
  if (!onSale) throw new ApiError("VALIDATION_FAILED", "Tickets for this event are not on sale");
  const hash = requestHash(request);
  return db.$transaction(async (tx) => {
    const earlier = await claimKey(tx, key, hash);
    if (earlier !== null) return { holdId: earlier, replayed: true };
    await releaseExpiredHolds(tx, [request.dateId]);
    await takeStock(tx, request);
    const [hold] = await tx.$queryRaw<{ id: string }[]>`
      INSERT INTO holds (id, event_date_id, fee_amount, expires_at)
      VALUES (uuidv7()::text, ${request.dateId}, ${quote.fee.amount}, now() + interval '30 minutes')
      RETURNING id`;
    if (hold === undefined) throw new Error("INSERT INTO holds returned no row");
    await tx.holdLine.createMany({
      data: request.lines.map((l) => ({ holdId: hold.id, ticketTierId: l.tierId, quantity: l.quantity })),
    });
    await tx.idempotencyKey.update({
      where: { scope_key: { scope: "create_hold", key } },
      data: { resourceId: hold.id },
    });
    return { holdId: hold.id, replayed: false };
  });
}
