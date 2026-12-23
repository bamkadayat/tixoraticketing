import { randomUUID } from "node:crypto";
import { expect, test, type APIRequestContext } from "@playwright/test";
import { expectAccessible } from "./axe.ts";

/* The API from playwright.config.ts; the seeded event has 8 General tickets left (pnpm db:seed). */
const API = "http://localhost:4010/api/v1";
const SLUG = "havsalt-lavvann-release-show";
const MAX_PER_HOLD = 6;

type Cart = { eventId: string; dateId: string; tierId: string };
type SeededEvent = {
  id: string;
  title: string;
  dates: { id: string; remaining: number }[];
  tiers: { id: string }[];
};

async function readCart(request: APIRequestContext): Promise<Cart & { left: number; title: string }> {
  const res = await request.get(`${API}/events/${SLUG}`);
  expect(res.ok()).toBe(true);
  const event = (await res.json()) as SeededEvent;
  const [date] = event.dates;
  const [tier] = event.tiers;
  if (date === undefined || tier === undefined) throw new Error(`${SLUG} has no date or tier`);
  return { eventId: event.id, dateId: date.id, tierId: tier.id, left: date.remaining, title: event.title };
}

/* The first buyer: holds tickets, 6 at a time and then 1 at a time, each with its own key (Q-003), until
   the API says SOLD_OUT. Holding until refused, not by the count read earlier, also covers expired holds
   that the API gives back on the first write (Q-007). */
async function takeAll(request: APIRequestContext, cart: Cart, holds: string[]) {
  for (const quantity of [MAX_PER_HOLD, 1]) {
    for (;;) {
      const res = await request.post(`${API}/holds`, {
        headers: { "Idempotency-Key": randomUUID() },
        data: { eventId: cart.eventId, dateId: cart.dateId, lines: [{ tierId: cart.tierId, quantity }] },
      });
      const body = (await res.json()) as { id?: string; code?: string };
      if (res.status() !== 201) {
        expect(body.code).toBe("SOLD_OUT");
        break;
      }
      holds.push(body.id ?? "");
    }
  }
}

/* R-TEST journey 2 on the local stack: the real API's stock decides (ADR-002), not the mock. */
test("B5-T2 the last ticket is taken and the second buyer sees the sold-out message", async ({
  page,
  request,
}) => {
  const { left, title, ...cart } = await readCart(request);
  expect(left).toBeGreaterThan(0);
  await page.goto(`/events/${SLUG}/checkout`);
  await page.getByRole("button", { name: "Add one: General tickets" }).click();
  const continueButton = page.getByRole("button", { name: "Continue with 1 ticket" });
  await expect(continueButton).toBeVisible();
  await expectAccessible(page);

  const holds: string[] = [];
  try {
    await takeAll(request, cart, holds);
    await continueButton.click();
    const soldOut = "Some of these tickets just sold out. Change your tickets and try again.";
    await expect(page.getByRole("alert").filter({ hasText: soldOut })).toBeVisible();
    const tiers = page.getByRole("list", { name: "Ticket tiers" });
    await expect(tiers.getByText("Sold out", { exact: true })).toBeVisible();
    /* #276: Next.js 16.5.1 re-creates the streamed <title> on router.refresh(), leaving a gap of about
       300 ms without one, so axe waits for the step's title (Q-042). */
    await expect(page).toHaveTitle(`Select tickets – ${title} – Tixora`);
    await expectAccessible(page);
  } finally {
    /* Gives the stock back, so the journey can run again on the same database. */
    for (const id of holds) await request.delete(`${API}/holds/${id}`);
  }
});
