import { render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { api, ApiRequestError, type TicketOrder } from "@/lib/api";
import { TicketsContent } from "@/features/my-tickets/tickets-content";

const DAY = 86_400_000;

/* A seeded order from the mock, moved to an evening that ends `endsIn` ms from now. */
async function orderEnding(id: string, endsIn: number): Promise<TicketOrder> {
  const [seed] = (await api.listMyOrders({ limit: 1 })).items;
  if (seed === undefined) throw new Error("The mock has no orders");
  const [first] = seed.event.dates;
  if (first === undefined) throw new Error("The seeded event has no dates");
  const end = Date.now() + endsIn;
  const date = {
    ...first,
    startsAt: new Date(end - 3_600_000).toISOString(),
    endsAt: new Date(end).toISOString(),
  };
  return {
    ...seed,
    order: { ...seed.order, id, dateId: date.id },
    event: { ...seed.event, title: `Event ${id}`, dates: [date] },
  };
}

afterEach(() => {
  vi.restoreAllMocks();
});

it("B6-W5 signed out shows a sign-in prompt that comes back to My tickets", async () => {
  vi.spyOn(api, "listMyOrders").mockRejectedValue(
    new ApiRequestError({ code: "NOT_AUTHENTICATED", message: "Sign in first." }),
  );
  render(await TicketsContent({ tab: "upcoming" }));
  screen.getByRole("heading", { name: "Sign in to see your tickets" });
  expect(screen.getByRole("link", { name: "Sign in" }).getAttribute("href")).toBe("/sign-in?next=/tickets");
  expect(screen.queryByRole("tablist")).toBeNull();
});

it("B6-W6 loads every page of orders, following nextCursor", async () => {
  const [a, b, c] = [
    await orderEnding("A", DAY),
    await orderEnding("B", 2 * DAY),
    await orderEnding("C", 3 * DAY),
  ];
  const list = vi
    .spyOn(api, "listMyOrders")
    .mockResolvedValueOnce({ items: [a], nextCursor: "c1" })
    .mockResolvedValueOnce({ items: [b], nextCursor: "c2" })
    .mockResolvedValueOnce({ items: [c], nextCursor: null });
  render(await TicketsContent({ tab: "upcoming" }));
  expect(list.mock.calls).toEqual([
    [{ limit: 100 }],
    [{ limit: 100, cursor: "c1" }],
    [{ limit: 100, cursor: "c2" }],
  ]);
  screen.getByRole("tab", { name: "Upcoming (3)" });
});

it("B6-W7 splits orders into Upcoming and Past by the end of the event's last date", async () => {
  const items = [await orderEnding("ended", -60_000), await orderEnding("ending", 60_000)];
  vi.spyOn(api, "listMyOrders").mockResolvedValue({ items, nextCursor: null });
  render(await TicketsContent({ tab: "past" }));
  screen.getByRole("tab", { name: "Upcoming (1)" });
  screen.getByRole("tab", { name: "Past (1)" });
  screen.getByRole("heading", { name: "Event ended" });
  expect(screen.queryByRole("heading", { name: "Event ending" })).toBeNull();
});
