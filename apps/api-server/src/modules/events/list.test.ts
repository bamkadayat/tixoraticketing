import request from "supertest";
import { afterAll, expect, it } from "vitest";
import { createApp } from "../../app.ts";
import { testAuth } from "../../test/auth-settings.ts";
import { testDb } from "../../test/database.ts";
import { unusedPayments } from "../../test/fake-stripe.ts";

const db = testDb();
const app = createApp(db, unusedPayments(), testAuth());
const TABLES = [
  "event_dates",
  "events",
  "hold_lines",
  "holds",
  "idempotency_keys",
  "jobs",
  "login_methods",
  "magic_link_tokens",
  "order_lines",
  "orders",
  "organizers",
  "sessions",
  "stock",
  "stripe_events",
  "ticket_tiers",
  "tickets",
  "users",
  "venues",
];

afterAll(async () => {
  await db.$disconnect();
});

it("B1-T2 treats a search containing SQL as text: empty list, every table still there", async () => {
  const res = await request(app).get("/api/v1/events").query({ q: "'; DROP TABLE events; --" });

  expect(res.status).toBe(200);
  expect(res.body).toEqual({ items: [], nextCursor: null });
  const tables = await db.$queryRaw<{ table_name: string }[]>`
    SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' AND table_name <> '_prisma_migrations'
    ORDER BY table_name`;
  expect(tables.map((t) => t.table_name)).toEqual(TABLES);
});
