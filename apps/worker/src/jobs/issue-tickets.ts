import { randomBytes } from "node:crypto";
import type { Db } from "@tixora/db";
import { JobError } from "./job-error.ts";

/* Crockford base32: no I, L, O or U, so a code read aloud or typed is hard to get wrong. */
const ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";

/* TX-XXXX-XXXX-XXXX: 12 characters of 5 random bits each (60 bits), so a code can't be guessed. */
function ticketCode(): string {
  const chars = [...randomBytes(12)].map((byte) => ALPHABET[byte % 32] ?? "0").join("");
  return `TX-${chars.slice(0, 4)}-${chars.slice(4, 8)}-${chars.slice(8)}`;
}

/* B4-AC4: one ticket per bought seat, numbered 1..n in tier order. A second run, or one after a crash, finds the
   seats taken (unique order and seat) and adds nothing; the tickets and the finished job commit together. */
export async function issueTickets(db: Db, job: { id: string; order_id: string }): Promise<void> {
  await db.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id: job.order_id },
      select: {
        status: true,
        buyerName: true,
        lines: { orderBy: { ticketTierId: "asc" }, select: { ticketTierId: true, quantity: true } },
      },
    });
    if (order?.status !== "confirmed") throw new JobError("The order is not confirmed");
    const tiers = order.lines.flatMap((l) => Array.from({ length: l.quantity }, () => l.ticketTierId));
    const codes = tiers.map(ticketCode);
    await tx.$executeRaw`
      INSERT INTO tickets (id, order_id, ticket_tier_id, seat_number, code, holder_name)
      SELECT gen_random_uuid()::text, ${job.order_id}, seat.tier, seat.number::int, seat.code, ${order.buyerName}
      FROM unnest(${tiers}::text[], ${codes}::text[]) WITH ORDINALITY AS seat(tier, code, number)
      ON CONFLICT (order_id, seat_number) DO NOTHING`;
    await tx.$executeRaw`UPDATE jobs SET status = 'done', updated_at = now() WHERE id = ${job.id}`;
  });
}
