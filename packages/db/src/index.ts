import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "./generated/client.ts";

export type Db = PrismaClient;

/* ADR-005: one client per process; create it once at startup and pass it in. */
export function createDb(connectionString: string): Db {
  const adapter = new PrismaPg({ connectionString, connectionTimeoutMillis: 2000 });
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
