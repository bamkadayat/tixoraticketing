import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { Event, OrderLine } from "@tixora/shared";
import { TicketStep } from "@/features/checkout/ticket-step";
import { formatMoney } from "@/lib/format";

/* Testing Library matches text with plain spaces; formatMoney uses no-break spaces. */
const nok = (amount: number) => formatMoney({ amount, currency: "NOK" }).replace(/\s/g, " ");
const prices: Record<string, number> = { early: 29500, general: 39500, vip: 89000 };
const quoteCart = vi.fn((_eventId: string, _dateId: string, lines: OrderLine[]) => {
  const count = lines.reduce((n, l) => n + l.quantity, 0);
  const subtotal = lines.reduce((n, l) => n + (prices[l.tierId] ?? 0) * l.quantity, 0);
  const money = (amount: number) => ({ amount, currency: "NOK" as const });
  return Promise.resolve({
    subtotal: money(subtotal),
    fee: money(count * 2500),
    total: money(subtotal + count * 2500),
  });
});
vi.mock("@/lib/api", () => ({
  api: { quoteCart: (e: string, d: string, l: OrderLine[]) => quoteCart(e, d, l) },
}));

const tier = (id: string, name: string, quantity: number, sold: number) => ({
  id,
  name,
  price: { amount: prices[id] ?? 0, currency: "NOK" as const },
  quantity,
  sold,
});
const date = (id: string, startsAt: string, remaining: number) => ({
  id,
  startsAt,
  endsAt: startsAt.replace("T17", "T22"),
  remaining,
});
const event = {
  id: "e3",
  slug: "winter-light-festival",
  title: "Winter Light Festival",
  coverImage: "/covers/x.jpg",
  venue: { name: "Tøyenparken", city: "Oslo" },
  dates: [date("d1", "2027-01-29T17:00:00Z", 0), date("d2", "2027-01-30T17:00:00Z", 820)],
  tiers: [
    tier("early", "Early Bird", 100, 100),
    tier("general", "General", 1500, 300),
    tier("vip", "VIP", 100, 4),
  ],
  status: "on_sale",
  timeZone: "Europe/Oslo",
  currency: "NOK",
} as Event;

describe("Ticket step", () => {
  it("F4-T1 steppers update the cart and total, sold out is disabled, and the order stops at 6", async () => {
    const user = userEvent.setup();
    render(<TicketStep event={event} />);
    const cart = screen.getByRole("region", { name: /Your cart/ });
    within(cart).getByText("No tickets yet");
    const cont = screen.getByRole("button", { name: "Continue", description: "Choose at least one ticket" });
    expect(cont.getAttribute("aria-disabled")).toBe("true");

    const [soldOutEvening, openEvening] = screen.getAllByRole("radio");
    expect(soldOutEvening).toHaveProperty("disabled", true);
    expect(openEvening).toHaveProperty("checked", true);
    expect(screen.getByRole("group", { name: "Early Bird tickets" })).toHaveProperty("disabled", true);
    /* The sold-out evening and the sold-out tier both say so. */
    expect(screen.getAllByText("Sold out")).toHaveLength(2);

    await user.click(screen.getByRole("button", { name: "Add one: General tickets" }));
    await user.click(screen.getByRole("button", { name: "Add one: General tickets" }));
    await user.click(screen.getByRole("button", { name: "Add one: VIP tickets" }));
    within(cart).getByRole("heading", { name: "Your cart (3 tickets)" });
    within(cart).getByText("2 × General");
    await within(cart).findByText(nok(175_500));
    expect(quoteCart).toHaveBeenLastCalledWith("e3", "d2", [
      { tierId: "general", quantity: 2 },
      { tierId: "vip", quantity: 1 },
    ]);
    screen.getByRole("button", { name: "Continue with 3 tickets" });

    const addVip = screen.getByRole("button", { name: "Add one: VIP tickets" });
    for (let i = 0; i < 4; i += 1) await user.click(addVip);
    within(cart).getByRole("heading", { name: "Your cart (6 tickets)" });
    expect(addVip.getAttribute("aria-disabled")).toBe("true");
    await user.click(addVip);
    within(cart).getByRole("heading", { name: "Your cart (6 tickets)" });
    expect(
      screen.getByRole("button", { name: "Add one: General tickets" }).getAttribute("aria-disabled"),
    ).toBe("true");
    await waitFor(() => {
      within(cart).getByText(nok(2 * 39_500 + 4 * 89_000 + 6 * 2500));
    });
  });
});
