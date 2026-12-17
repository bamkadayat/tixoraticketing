import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "./generated/client.ts";

export { Prisma } from "./generated/client.ts";
export { releaseExpiredBatch, releaseExpiredHolds, releaseHold } from "./holds.ts";
export type Db = PrismaClient;

/* R-DB-5: no app query may run longer than 5 seconds. Neon also sets it on the app role (#205). */
const STATEMENT_TIMEOUT_MS = 5_000;

/* ADR-005: one client per process; create it once at startup and pass it in. */
export function createDb(connectionString: string): Db {
  const adapter = new PrismaPg({
    connectionString,
    connectionTimeoutMillis: 2000,
    statement_timeout: STATEMENT_TIMEOUT_MS,
  });
  return new PrismaClient({ adapter });
}

export async function databaseIsUp(db: Db): Promise<boolean> {
  try {
    await db.$queryRaw`SELECT 1`;
    return true;
  } catch {
    return false;
  }
}
