import { randomUUID } from "node:crypto";
import request from "supertest";
import { afterAll, beforeAll, expect, it } from "vitest";
import { createApp } from "../../app.ts";
import { testAuth } from "../../test/auth-settings.ts";
import { testDb } from "../../test/database.ts";
import { unusedPayments } from "../../test/fake-stripe.ts";

/* Supertest against Postgres (R-TEST-10). The test adds its own rows and removes them afterwards. */
const db = testDb();
const app = createApp(db, unusedPayments(), testAuth());
const id = `t1-${randomUUID().slice(0, 8)}`;

beforeAll(async () => {
  await db.organizer.create({ data: { id, name: "Test organizer" } });
  await db.venue.create({
    data: {
      id,
      name: "Test venue",
      address: "Testgata 1",
      city: "Bergen",
      postalCode: "5000",
      lat: 60,
      lng: 5,
      stepFree: true,
      hearingLoop: false,
      accessibleToilet: true,
      quietZone: false,
    },
  });
  await db.event.create({
    data: {
      id,
      slug: id,
      organizerId: id,
      venueId: id,
      city: "Bergen",
      title: "Test",
      description: "Test",
      category: "concert",
      coverImage: "/t.jpg",
      coverAlt: "Test",
      status: "on_sale",
      firstStartsAt: new Date("2027-01-01T18:00:00Z"),
      minPriceAmount: 19900,
      dates: {
        create: { id, startsAt: new Date("2027-01-01T18:00:00Z"), endsAt: new Date("2027-01-01T21:00:00Z") },
      },
      tiers: {
        create: [
          { id: `${id}-a`, position: 1, name: "General", priceAmount: 19900, quantity: 10 },
          { id: `${id}-b`, position: 2, name: "VIP", priceAmount: 45050, quantity: 10 },
        ],
      },
    },
  });
});

afterAll(async () => {
  /* Dates and tiers go with the event (onDelete: Cascade). */
  await db.event.delete({ where: { id } });
  await db.venue.delete({ where: { id } });
  await db.organizer.delete({ where: { id } });
  await db.$disconnect();
});

it("B1-T1 calculates the quote's fee and total in øre from the database's prices", async () => {
  const res = await request(app)
    .post("/api/v1/quotes")
    .send({
      eventId: id,
      dateId: id,
      lines: [
        { tierId: `${id}-a`, quantity: 2, price: 1 },
        { tierId: `${id}-b`, quantity: 1, price: 1 },
      ],
      total: 1,
    });

  expect(res.status).toBe(200);
  expect(res.body).toEqual({
    subtotal: { amount: 2 * 19900 + 45050, currency: "NOK" },
    fee: { amount: 3 * 2500, currency: "NOK" },
    total: { amount: 2 * 19900 + 45050 + 3 * 2500, currency: "NOK" },
  });
});
