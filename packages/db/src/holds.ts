import { Prisma } from "./generated/client.ts";

/* Anything that can run raw SQL: the client or an interactive transaction. */
type Sql = Pick<Prisma.TransactionClient, "$queryRaw">;

/* ADR-002, B2: releasing a hold and giving its stock back is one statement. Only holds this statement moves
   from 'active' to 'released' return stock, so a hold released by the buyer, a read and the job at the same
   moment returns its tickets exactly once. Lines are summed per stock row, because UPDATE … FROM applies only
   one match per row. Returns how many holds it released. */
async function release(db: Sql, holdIds: Prisma.Sql): Promise<number> {
  const [row] = await db.$queryRaw<{ released: number }[]>`
    WITH released AS (
      UPDATE holds SET status = 'released', updated_at = now()
      WHERE status = 'active' AND id IN (${holdIds})
      RETURNING id, event_date_id
    ), returned AS (
      UPDATE stock s SET remaining = s.remaining + l.quantity
      FROM (
        SELECT r.event_date_id, hl.ticket_tier_id, sum(hl.quantity)::int AS quantity
        FROM released r JOIN hold_lines hl ON hl.hold_id = r.id
        GROUP BY r.event_date_id, hl.ticket_tier_id
      ) l
      WHERE s.event_date_id = l.event_date_id AND s.ticket_tier_id = l.ticket_tier_id
    )
    SELECT count(*)::int AS released FROM released`;
  return row?.released ?? 0;
}

/* By hand, or one hold found expired. A second caller waits for the row, sees it is no longer active and
   changes nothing. */
export const releaseHold = (db: Sql, holdId: string) => release(db, Prisma.sql`SELECT ${holdId}::text`);

/* Lazily, before stock for these dates is reserved or shown (ADR-002). Rows another release holds are
   skipped. */
export const releaseExpiredHolds = (db: Sql, eventDateIds: string[]) =>
  release(
    db,
    Prisma.sql`SELECT id FROM holds
      WHERE event_date_id IN (${Prisma.join(eventDateIds)}) AND status = 'active' AND expires_at <= now()
      ORDER BY expires_at LIMIT 100 FOR UPDATE SKIP LOCKED`,
  );

/* The release-holds job (Q-044): the oldest expired holds on any date, skipping rows another release holds. */
export const releaseExpiredBatch = (db: Sql, size: number) =>
  release(
    db,
    Prisma.sql`SELECT id FROM holds
      WHERE status = 'active' AND expires_at <= now()
      ORDER BY expires_at LIMIT ${size} FOR UPDATE SKIP LOCKED`,
  );
