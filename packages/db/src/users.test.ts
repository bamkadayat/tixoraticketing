import { randomUUID } from "node:crypto";
import { afterAll, expect, it } from "vitest";
import { createDb } from "./index.ts";

/* Real Postgres (R-TEST-10): the local compose database, or CI's service. */
try {
  process.loadEnvFile(".env");
} catch {
  /* No .env (CI): DATABASE_URL comes from the environment. */
}
const db = createDb(process.env["DATABASE_URL"] ?? "");
const id = `t-${randomUUID().slice(0, 8)}`;
const email = `${id}@example.no`;

afterAll(async () => {
  await db.user.deleteMany({ where: { id: { startsWith: id } } });
  await db.$disconnect();
});

it("B6-AC2 one email is one account, whatever its case", async () => {
  await db.user.create({ data: { id: `${id}-a`, email } });
  await expect(db.user.create({ data: { id: `${id}-b`, email } })).rejects.toThrow("users_email_key");
  /* Stored lower-cased, so another case can't slip past the unique index. */
  await expect(db.user.create({ data: { id: `${id}-c`, email: email.toUpperCase() } })).rejects.toThrow(
    "users_email_check",
  );
});

it("B6-AC2 a Google subject signs in to one account only", async () => {
  const subject = `google-${id}`;
  await db.user.create({ data: { id: `${id}-g1`, email: `g1-${email}` } });
  await db.user.create({ data: { id: `${id}-g2`, email: `g2-${email}` } });
  await db.loginMethod.create({ data: { userId: `${id}-g1`, provider: "google", subject } });
  await expect(
    db.loginMethod.create({ data: { userId: `${id}-g2`, provider: "google", subject } }),
  ).rejects.toThrow("login_methods_provider_subject_key");
});
