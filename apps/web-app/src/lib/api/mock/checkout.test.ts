import { ticketOrderPageSchema } from "@tixora/shared";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { ticketsApi } from "./checkout.ts";

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

/* The mock waits like a network call. */
async function settled<T>(call: Promise<T>): Promise<T> {
  await vi.advanceTimersByTimeAsync(800);
  return call;
}

it("B6-W5 the mock lists the seeded orders newest first, page by page", async () => {
  const all = await settled(ticketsApi.listMyOrders());
  const first = await settled(ticketsApi.listMyOrders({ limit: 2 }));
  const rest = await settled(ticketsApi.listMyOrders({ limit: 100, cursor: first.nextCursor ?? "" }));

  expect(all.items.length).toBeGreaterThan(2);
  const times = all.items.map((i) => Date.parse(i.order.createdAt));
  expect(times).toEqual([...times].sort((a, b) => b - a));
  expect(first.items).toHaveLength(2);
  expect([...first.items, ...rest.items]).toEqual(all.items);
  expect(rest.nextCursor).toBeNull();
});

it("B6-W6 ticketOrderPageSchema rejects an order whose ticket has a status outside the contract", async () => {
  const page = await settled(ticketsApi.listMyOrders({ limit: 1 }));
  const [item] = page.items;
  const [ticket] = item?.tickets ?? [];
  const refunded = { ...item, tickets: [{ ...ticket, status: "refunded" }] };

  expect(ticketOrderPageSchema.safeParse(page).success).toBe(true);
  expect(ticketOrderPageSchema.safeParse({ ...page, items: [refunded] }).success).toBe(false);
});
