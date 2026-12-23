import request from "supertest";
import { afterAll, expect, it } from "vitest";
import { createApp } from "../../app.ts";
import { testAuth } from "../../test/auth-settings.ts";
import { testDb } from "../../test/database.ts";
import { unusedPayments } from "../../test/fake-stripe.ts";

const db = testDb();
const started = new Date();
const SECRET = "test-proxy-secret";

/* CI runs the tests before the seed, so the demo organizer is made here exactly as the seed makes it. */
const DEMO = { id: "user-demo-organizer", email: "organizer@example.no", name: "Demo Organizer" };
await db.user.upsert({ where: { id: DEMO.id }, create: { ...DEMO, role: "organizer" }, update: {} });

afterAll(async () => {
  await db.session.deleteMany({ where: { userId: DEMO.id, createdAt: { gte: started } } });
  await db.$disconnect();
});

/* A new app per test, so each starts with fresh rate limits. Every request comes from loopback, standing in
   for tixora-web's one address; the headers are what the web server sends (#348). */
const newApp = (proxySecret: string | null = SECRET) =>
  createApp(db, unusedPayments(), { ...testAuth(), demoSignIn: true, proxySecret });
type App = ReturnType<typeof newApp>;
type Forwarded = { ip?: string; key?: string };
function demo(app: App, { ip, key }: Forwarded) {
  const headers: Record<string, string> = {};
  if (ip !== undefined) headers["X-Tixora-Client-IP"] = ip;
  if (key !== undefined) headers["X-Tixora-Proxy-Key"] = key;
  return request(app).post("/api/v1/auth/demo").set(headers).send({ role: "organizer" });
}

async function useUp(app: App, forwarded: Forwarded) {
  for (let i = 0; i < 30; i += 1) expect((await demo(app, forwarded)).status).toBe(200);
}

it("B6-T8 with the right key, two forwarded clients through one web server get separate limits", async () => {
  const app = newApp();
  await useUp(app, { ip: "203.0.113.7", key: SECRET });

  expect((await demo(app, { ip: "203.0.113.7:61000", key: SECRET })).status).toBe(429);
  expect((await demo(app, { ip: "198.51.100.9", key: SECRET })).status).toBe(200);
  expect((await demo(app, { ip: "[2001:DB8::1]:443", key: SECRET })).status).toBe(200);
});

it("B6-T8 with a wrong or missing key, the forwarded IP is ignored", async () => {
  const app = newApp();
  await useUp(app, { ip: "203.0.113.7", key: "wrong" });

  /* All of these land in the web server's own bucket, which is used up. */
  expect((await demo(app, { ip: "198.51.100.9", key: "test-proxy-secreX" })).status).toBe(429);
  expect((await demo(app, { ip: "198.51.100.10" })).status).toBe(429);
  expect((await demo(app, { ip: "198.51.100.11", key: "" })).status).toBe(429);
  expect((await demo(app, { ip: "198.51.100.12", key: SECRET })).status).toBe(200);
});

it("B6-T8 without PROXY_SHARED_SECRET, the forwarded IP is ignored", async () => {
  const app = newApp(null);
  await useUp(app, { ip: "203.0.113.7", key: SECRET });

  expect((await demo(app, { ip: "198.51.100.9", key: SECRET })).status).toBe(429);
  expect((await demo(app, { ip: "198.51.100.10", key: "" })).status).toBe(429);
});

it("B6-T8 a forwarded value that isn't one IP address falls back to the web server's address", async () => {
  const app = newApp();
  await useUp(app, { ip: "not-an-ip", key: SECRET });

  for (const ip of ["999.1.1.1", "203.0.113.7, 198.51.100.9", "", "203.0.113.7:abc"]) {
    expect((await demo(app, { ip, key: SECRET })).status).toBe(429);
  }
  expect((await demo(app, {})).status).toBe(429);
  expect((await demo(app, { ip: "198.51.100.9", key: SECRET })).status).toBe(200);
});
