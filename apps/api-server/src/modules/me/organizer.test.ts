import request from "supertest";
import { afterAll, expect, it } from "vitest";
import { createApp } from "../../app.ts";
import { TEST_WEB_ORIGIN, testAuth } from "../../test/auth-settings.ts";
import { testDb } from "../../test/database.ts";
import { unusedPayments } from "../../test/fake-stripe.ts";
import { sessionFixture } from "../../test/session-fixture.ts";

const db = testDb();
const app = createApp(db, unusedPayments(), testAuth());
const { newUser, signIn, removeUsers } = sessionFixture(db);
const userIds: string[] = [];

afterAll(async () => {
  await db.organizer.deleteMany({ where: { userId: { in: userIds } } });
  await removeUsers();
  await db.$disconnect();
});

async function signedIn(role: "attendee" | "owner") {
  const id = await newUser();
  userIds.push(id);
  await db.user.update({ where: { id }, data: { role } });
  return { id, cookie: (await signIn(id)).cookie };
}

const become = (cookie: string, name: string) =>
  request(app)
    .post("/api/v1/me/organizer")
    .set("Cookie", cookie)
    .set("Origin", TEST_WEB_ORIGIN)
    .send({ name });
const roleOf = async (id: string) =>
  (await db.user.findUniqueOrThrow({ where: { id }, select: { role: true } })).role;

it("B6-T5 POST /me/organizer raises an attendee to organizer, keeps the owner and repeats safely", async () => {
  expect((await request(app).post("/api/v1/me/organizer").send({ name: "Nordlys" })).status).toBe(401);

  const attendee = await signedIn("attendee");
  const first = await become(attendee.cookie, "Nordlys Events");
  expect(first.status).toBe(200);
  expect(first.body).toEqual({ id: expect.any(String) as string, name: "Nordlys Events", verified: false });
  expect(await roleOf(attendee.id)).toBe("organizer");

  const again = await become(attendee.cookie, "Another name");
  expect(again.body).toEqual(first.body);
  expect(await db.organizer.count({ where: { userId: attendee.id } })).toBe(1);

  const owner = await signedIn("owner");
  expect((await become(owner.cookie, "Owner Events")).status).toBe(200);
  expect(await roleOf(owner.id)).toBe("owner");
});
