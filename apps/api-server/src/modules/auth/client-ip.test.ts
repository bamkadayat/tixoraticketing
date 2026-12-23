import request from "supertest";
import { afterAll, expect, it } from "vitest";
import { createApp } from "../../app.ts";
import { testAuth } from "../../test/auth-settings.ts";
import { testDb } from "../../test/database.ts";
import { unusedPayments } from "../../test/fake-stripe.ts";

const db = testDb();
const started = new Date();

/* CI runs the tests before the seed, so the demo organizer is made here exactly as the seed makes it. The
   attendee is left to demo.test.ts, which counts its sessions. */
const DEMO = { id: "user-demo-organizer", email: "organizer@example.no", name: "Demo Organizer" };
await db.user.upsert({ where: { id: DEMO.id }, create: { ...DEMO, role: "organizer" }, update: {} });

afterAll(async () => {
  await db.session.deleteMany({ where: { userId: DEMO.id, createdAt: { gte: started } } });
  await db.$disconnect();
});

/* A new app per test, so each starts with fresh rate limits. Supertest connects from loopback, standing in for
   Azure's front end; X-Forwarded-For is the header as it reaches the API, the front end's entry last. */
const newApp = () => createApp(db, unusedPayments(), { ...testAuth(), demoSignIn: true });
type App = ReturnType<typeof newApp>;
const demo = (app: App, forwardedFor: string) =>
  request(app).post("/api/v1/auth/demo").set("X-Forwarded-For", forwardedFor).send({ role: "organizer" });

async function useUp(app: App, forwardedFor: string) {
  for (let i = 0; i < 30; i += 1) expect((await demo(app, forwardedFor)).status).toBe(200);
}

it("B6-T8 the 31st demo sign-in from one client in 15 minutes answers 429; another client still signs in", async () => {
  const app = newApp();
  await useUp(app, "203.0.113.7:50001");

  const limited = await demo(app, "203.0.113.7:50001");
  expect(limited.status).toBe(429);
  expect(limited.body).toMatchObject({ code: "RATE_LIMITED" });
  expect(Number(limited.headers["retry-after"])).toBeGreaterThan(890);
  expect(Number(limited.headers["retry-after"])).toBeLessThanOrEqual(900);

  expect((await demo(app, "198.51.100.9:50002")).status).toBe(200);
});

it("B6-T8 an X-Forwarded-For entry written by the client can't choose another client's bucket", async () => {
  const app = newApp();
  await useUp(app, "203.0.113.7:50001");

  /* The limited client claims to be another; the front end's entry after it still names the real one. */
  expect((await demo(app, "198.51.100.9, 203.0.113.7:50003")).status).toBe(429);
  /* Another client claiming to be the limited one keeps its own bucket. */
  expect((await demo(app, "203.0.113.7, 198.51.100.9:50004")).status).toBe(200);
});

it("B6-T8 the port is dropped from IPv4 and IPv6 addresses, so one client keeps one bucket", async () => {
  const app = newApp();
  await useUp(app, "203.0.113.7:50001");
  expect((await demo(app, "203.0.113.7:61000")).status).toBe(429);
  expect((await demo(app, "203.0.113.7")).status).toBe(429);

  await useUp(app, "[2001:db8::1]:50001");
  expect((await demo(app, "[2001:db8::1]:443")).status).toBe(429);
  expect((await demo(app, "2001:DB8::1")).status).toBe(429);
  expect((await demo(app, "[2001:db8::2]:50001")).status).toBe(200);
});
