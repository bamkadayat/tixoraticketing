import { defineConfig } from "prisma/config";

/* Prisma 7 does not load .env; use Node's built-in loader when the file exists. */
try {
  process.loadEnvFile("../../.env");
} catch {
  /* No .env (CI): DATABASE_URL comes from the environment, or is not needed (generate). */
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  datasource: { url: process.env["DATABASE_URL"] ?? "" },
});
