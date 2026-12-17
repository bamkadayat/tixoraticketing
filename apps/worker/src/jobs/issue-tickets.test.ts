import { randomUUID } from "node:crypto";
import { createDb } from "@tixora/db";
import { afterAll, expect, it } from "vitest";
import { issueTickets } from "./issue-tickets.ts";
import { runDueJobs } from "./run-jobs.ts";
import { createStripe } from "../stripe.ts";

/* Real Postgres (R-TEST-10): the local compose database, or CI's service. */
try {
  process.loadEnvFile(".env");
} catch {
  /* No .env (CI): DATABASE_URL comes from the environment. */
}
const db = createDb(process.env["DATABASE_URL"] ?? "");
const id = `t-${randomUUID().slice(0, 8)}`;
const startsAt = new Date("2027-06-01T18:00:00Z");

afterAll(async () => {
  await db.ticket.deleteMany({ where: { orderId: id } });
  await db.job.deleteMany({ where: { orderId: id } });
  await db.order.deleteMany({ where: { id } });
  await db.hold.deleteMany({ where: { id } });
  await db.event.deleteMany({ where: { id } });
  await db.venue.deleteMany({ where: { id } });
  await db.organizer.deleteMany({ where: { id } });
  await db.$disconnect();
});

/* A confirmed order for 2 tickets of tier 1 and 1 of tier 2, and its queued issue-tickets job. */
async function confirmedOrder() {
  const tiers = [`${id}-t1`, `${id}-t2`];
  const lines = [
    { ticketTierId: tiers[0] ?? "", quantity: 2 },
    { ticketTierId: tiers[1] ?? "", quantity: 1 },
  ];
  const place = { id, name: "Test", address: "Testgata 1", city: "Oslo" as const, postalCode: "0150" };
  const access = {
    lat: 59.9,
    lng: 10.7,
    stepFree: true,
    hearingLoop: false,
    accessibleToilet: true,
    quietZone: false,
  };
  await db.organizer.create({ data: { id, name: "Test organizer" } });
  await db.venue.create({ data: { ...place, ...access } });
  await db.event.create({
    data: {
      id,
      slug: id,
      organizerId: id,
      venueId: id,
      city: "Oslo",
      title: "Test",
      description: "Test",
      category: "concert",
      coverImage: "/t.jpg",
      coverAlt: "Test",
      status: "on_sale",
      firstStartsAt: startsAt,
      minPriceAmount: 10000,
      dates: { create: { id, startsAt, endsAt: new Date("2027-06-01T21:00:00Z") } },
      tiers: {
        create: tiers.map((tier, i) => ({
          id: tier,
          position: i + 1,
          name: tier,
          priceAmount: 10000,
          quantity: 5,
        })),
      },
    },
  });
  const expiresAt = new Date(Date.now() + 1_800_000);
  await db.hold.create({
    data: { id, eventDateId: id, status: "converted", feeAmount: 0, expiresAt, lines: { create: lines } },
  });
  await db.order.create({
    data: {
      id,
      holdId: id,
      eventDateId: id,
      status: "confirmed",
      subtotalAmount: 30000,
      feeAmount: 0,
      totalAmount: 30000,
      buyerName: "Kari Nordmann",
      buyerEmail: "kari@example.test",
      lines: { create: lines.map((l) => ({ ...l, unitPriceAmount: 10000 })) },
    },
  });
  return db.job.create({ data: { type: "issue_tickets", orderId: id }, select: { id: true } });
}

const ticketsOf = () =>
  db.ticket.findMany({
    where: { orderId: id },
    orderBy: { seatNumber: "asc" },
    select: { seatNumber: true, ticketTierId: true, code: true, holderName: true },
  });

it("B4-T2 issue-tickets run twice for one order creates each ticket once", async () => {
  const job = await confirmedOrder();
  await Promise.all([
    issueTickets(db, { id: job.id, order_id: id }),
    issueTickets(db, { id: job.id, order_id: id }),
  ]);

  /* As if the worker had died after its work: the job is due again and the runner takes it. */
  await db.job.update({
    where: { id: job.id },
    data: { status: "queued", runAt: new Date(Date.now() - 1000) },
  });
  /* This test sends nothing to Stripe; a refund job from another test file fails fast on a closed port. */
  const stripe = createStripe("sk_test_unused", {
    host: "127.0.0.1",
    port: 9,
    protocol: "http",
    maxNetworkRetries: 0,
  });
  await runDueJobs({ db, stripe });

  const tickets = await ticketsOf();
  expect(tickets.map((t) => [t.seatNumber, t.ticketTierId])).toEqual([
    [1, `${id}-t1`],
    [2, `${id}-t1`],
    [3, `${id}-t2`],
  ]);
  expect(new Set(tickets.map((t) => t.code)).size).toBe(3);
  for (const t of tickets)
    expect(t.code).toMatch(/^TX-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}$/);
  expect(tickets.every((t) => t.holderName === "Kari Nordmann")).toBe(true);
  expect(
    await db.job.findUnique({ where: { id: job.id }, select: { status: true, attempts: true } }),
  ).toEqual({
    status: "done",
    attempts: 1,
  });
});
