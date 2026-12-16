import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import type { Event, OrderLine } from "@tixora/shared";
import { TicketStep } from "@/features/checkout/ticket-step";

type HoldInput = { eventId: string; dateId: string; lines: OrderLine[]; key: string };
const holdTickets = vi.fn<(input: HoldInput) => Promise<{ error: "CONFLICT" }>>(() =>
  Promise.resolve({ error: "CONFLICT" }),
);
vi.mock("@/lib/api", () => ({ api: {} }));
vi.mock("@/features/checkout/actions", () => ({ holdTickets: (i: HoldInput) => holdTickets(i) }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }) }));

const nok = (amount: number) => ({ amount, currency: "NOK" as const });
const tier = (id: string, name: string, price: number) => ({
  id,
  name,
  price: nok(price),
  quantity: 100,
  sold: 0,
});
const date = (id: string, startsAt: string) => ({ id, startsAt, endsAt: startsAt, remaining: 50 });
const event = {
  id: "e3",
  slug: "winter-light-festival",
  dates: [date("d1", "2027-01-29T17:00:00Z"), date("d2", "2027-01-30T17:00:00Z")],
  tiers: [tier("general", "General", 39_500), tier("vip", "VIP", 89_000)],
  status: "on_sale",
  timeZone: "Europe/Oslo",
  currency: "NOK",
} as Event;
const lines = [
  { tierId: "general", quantity: 2 },
  { tierId: "vip", quantity: 1 },
];
const quote = { subtotal: nok(168_000), fee: nok(7500), total: nok(175_500) };

it("F4-T2 a released cart shows the notice, and Retry holds the same tickets again", async () => {
  const user = userEvent.setup();
  render(<TicketStep event={event} released={{ cart: { dateId: "d2", lines, quote } }} />);
  screen.getByText("Your tickets were released");
  expect(screen.getAllByRole("radio")[1]).toHaveProperty("checked", true);
  screen.getByRole("heading", { name: "Your cart (3 tickets)" });

  await user.click(screen.getByRole("button", { name: "Retry" }));
  expect(holdTickets).toHaveBeenCalledTimes(1);
  expect(holdTickets.mock.calls[0]?.[0]).toMatchObject({ eventId: "e3", dateId: "d2", lines });
  expect(holdTickets.mock.calls[0]?.[0].key).not.toBe("");
});
