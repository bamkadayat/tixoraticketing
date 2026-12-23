import request from "supertest";
import { afterAll, expect, it } from "vitest";
import { createApp } from "../../app.ts";
import { testAuth } from "../../test/auth-settings.ts";
import { testDb } from "../../test/database.ts";
import { unusedPayments } from "../../test/fake-stripe.ts";

const db = testDb();
const off = createApp(db, unusedPayments(), testAuth());
const on = createApp(db, unusedPayments(), { ...testAuth(), demoSignIn: true });
const started: string[] = [];

/* CI runs the tests before the seed, so the demo attendee is made here exactly as the seed makes it. */
const DEMO = { id: "user-demo-attendee", email: "attendee@example.no", name: "Demo Attendee" };
await db.user.upsert({ where: { id: DEMO.id }, create: { ...DEMO, role: "attendee" }, update: {} });

afterAll(async () => {
  await db.session.deleteMany({ where: { id: { in: started } } });
  await db.$disconnect();
});

const demo = (app: typeof on, body: object) => request(app).post("/api/v1/auth/demo").send(body);

it("B6-T7 demo sign-in is off by default and signs in to the seeded demo account when on", async () => {
  const before = await db.session.findMany({ where: { userId: DEMO.id }, select: { id: true } });

  const closed = await demo(off, { role: "attendee" });
  expect(closed.status).toBe(404);
  expect(closed.body).toMatchObject({ code: "NOT_FOUND" });
  expect(closed.headers["set-cookie"]).toBeUndefined();

  expect((await demo(on, { role: "admin" })).status).toBe(400);

  const res = await demo(on, { role: "attendee" });
  const after = await db.session.findMany({ where: { userId: DEMO.id }, select: { id: true } });
  started.push(...after.map((s) => s.id).filter((id) => !before.some((b) => b.id === id)));
  expect(res.status).toBe(200);
  expect(res.body).toMatchObject({ id: DEMO.id, email: DEMO.email, role: "attendee" });
  expect(started).toHaveLength(1);

  const cookie = /^tixora_session=[^;]*/.exec(res.headers["set-cookie"]?.[0] ?? "")?.[0] ?? "";
  const session = await request(on).get("/api/v1/auth/session").set("Cookie", cookie);
  expect(session.body).toMatchObject({ id: DEMO.id, role: "attendee" });
});
