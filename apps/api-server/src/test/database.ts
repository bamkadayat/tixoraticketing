import { createDb } from "@tixora/db";

/* API tests run against Postgres (R-TEST-10): the local compose database, or CI's service. */
export function testDb() {
  try {
    process.loadEnvFile(".env");
  } catch {
    /* No .env (CI): DATABASE_URL comes from the environment. */
  }
  const databaseUrl = process.env["DATABASE_URL"];
  if (databaseUrl === undefined) {
    throw new Error("DATABASE_URL is not set: copy .env.example to .env and run docker compose up -d");
  }
  return createDb(databaseUrl);
}
