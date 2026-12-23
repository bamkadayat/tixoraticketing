import { expect, test } from "@playwright/test";
import { expectAccessible } from "./axe.ts";

const EVENT = "Stavanger Matfest";

/* R-TEST journey 1 on the mock API: Pay goes to the mock's checkout URL, the order waits as
   pending_payment and confirms 2–4 s later, like the Stripe webhook on the real API (Q-001). */
test("B5-T1 finds an event, chooses tickets, pays and sees the confirmed order", async ({ page }) => {
  await page.goto("/events");
  await page.getByRole("searchbox", { name: "Search events" }).fill("Matfest");
  await page.getByRole("button", { name: "Search", exact: true }).click();
  await page.getByRole("link", { name: EVENT, exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: EVENT })).toBeVisible();
  await expectAccessible(page);

  await page.getByRole("link", { name: "Get tickets" }).click();
  const addEntry = page.getByRole("button", { name: "Add one: Entry tickets" });
  await addEntry.click();
  await addEntry.click();
  await expectAccessible(page);
  await page.getByRole("button", { name: "Continue with 2 tickets" }).click();

  await page.getByLabel("Full name").fill("Kari Nordmann");
  await page.getByLabel("Email for tickets").fill("kari.nordmann@example.no");
  await page.getByRole("checkbox", { name: /I accept the terms of purchase/ }).check();
  await expectAccessible(page);
  await page.getByRole("button", { name: /^Pay/ }).click();

  await expect(page.getByRole("heading", { level: 1, name: "Purchase confirmed!" })).toBeVisible({
    timeout: 15_000,
  });
  const orderId = new URL(page.url()).searchParams.get("order");
  expect(orderId).toMatch(/^TX-\d+$/);
  await expect(page.getByRole("heading", { name: `Order #${orderId ?? ""}` })).toBeVisible();
  await expect(page.getByText("2 × Entry")).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: EVENT })).toBeVisible();
  await expectAccessible(page);
});
