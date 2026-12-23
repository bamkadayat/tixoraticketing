import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "./generated/client.ts";

export { Prisma } from "./generated/client.ts";
export { releaseExpiredBatch, releaseExpiredHolds, releaseHold } from "./holds.ts";
export type Db = PrismaClient;

/* R-DB-5: no app query may run longer than 5 seconds. Neon also sets it on the app role (#205). */
const STATEMENT_TIMEOUT_MS = 5_000;

/* #365: a new connection (TLS and sign-in through Neon's pooler) took over 2 s while the shared App Service
   CPU was busy. 5 s still leaves the web app's 10 s request budget room for a 5 s query. */
const CONNECT_TIMEOUT_MS = 5_000;
/* #365: pg closes idle connections after 10 s, so a quiet API opened a new one for almost every page. A minute
   keeps one warm between clicks and stays under Azure's 4-minute idle cut-off for outbound connections. */
const IDLE_TIMEOUT_MS = 60_000;

/* ADR-005: one client per process; create it once at startup and pass it in. */
export function createDb(connectionString: string): Db {
  const adapter = new PrismaPg({
    connectionString,
    connectionTimeoutMillis: CONNECT_TIMEOUT_MS,
    idleTimeoutMillis: IDLE_TIMEOUT_MS,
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
