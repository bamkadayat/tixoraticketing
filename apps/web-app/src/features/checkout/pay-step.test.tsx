import { act, render, screen } from "@testing-library/react";
import userEvent, { type UserEvent } from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Attendee, Event, Hold } from "@tixora/shared";
import { PayStep } from "@/features/checkout/pay-step";

type PayInput = { holdId: string; attendee: Attendee; key: string };
type PayResult = { error: "CONFLICT" };
const payOrder = vi.fn<(input: PayInput) => Promise<PayResult>>();
vi.mock("@/features/checkout/actions", () => ({ payOrder: (i: PayInput) => payOrder(i) }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));
/* The shared Checkbox (Radix) measures itself; jsdom has no ResizeObserver. */
vi.stubGlobal(
  "ResizeObserver",
  class {
    observe() {}
    unobserve() {}
    disconnect() {}
  },
);

const nok = (amount: number) => ({ amount, currency: "NOK" as const });
const date = { id: "d2", startsAt: "2027-01-30T17:00:00Z", endsAt: "2027-01-30T22:00:00Z", remaining: 800 };
const event = {
  id: "e3",
  slug: "winter-light-festival",
  dates: [date],
  tiers: [{ id: "general", name: "General", price: nok(39_500), quantity: 1500, sold: 300 }],
  timeZone: "Europe/Oslo",
} as Event;
const hold: Hold = {
  id: "h1",
  eventId: "e3",
  dateId: "d2",
  lines: [{ tierId: "general", quantity: 2 }],
  fee: nok(5000),
  expiresAt: "2027-01-30T12:30:00Z",
};
const quote = { subtotal: nok(79_000), fee: nok(5000), total: nok(84_000) };

const renderStep = () =>
  render(<PayStep event={event} hold={hold} date={date} quote={quote} prefill={{ name: "", email: "" }} />);
const fillIn = async (user: UserEvent) => {
  await user.type(screen.getByLabelText("Full name"), "Kari Nordmann");
  await user.type(screen.getByLabelText("Email for tickets"), "kari@example.no");
};
const payButton = () => screen.getByRole("button", { name: /^Pay NOK/ });

describe("Pay step", () => {
  beforeEach(() => {
    payOrder.mockReset();
  });

  it("F4-T4 Pay stays off with a visible reason until the terms are accepted", async () => {
    const user = userEvent.setup();
    renderStep();
    await fillIn(user);
    expect(payButton().getAttribute("aria-disabled")).toBe("true");
    expect(payButton().getAttribute("aria-describedby")).toBe(screen.getByText("Accept the terms to pay").id);
    await user.click(payButton());
    expect(payOrder).not.toHaveBeenCalled();

    await user.click(screen.getByRole("checkbox", { name: /I accept the terms of purchase/ }));
    expect(payButton().getAttribute("aria-disabled")).toBe("false");
    expect(screen.queryByText("Accept the terms to pay")).toBeNull();
    payOrder.mockResolvedValue({ error: "CONFLICT" });
    await user.click(payButton());
    expect(payOrder).toHaveBeenCalledTimes(1);
    expect(payOrder.mock.calls[0]?.[0]).toMatchObject({
      holdId: "h1",
      attendee: { name: "Kari Nordmann", email: "kari@example.no" },
    });
  });

  it("F4-T3 a double click on Pay sends one order request; a retry reuses its key, new details get a new one", async () => {
    const user = userEvent.setup();
    let answer: (result: PayResult) => void = () => undefined;
    payOrder.mockImplementation(() => new Promise((resolve) => (answer = resolve)));
    renderStep();
    await fillIn(user);
    await user.click(screen.getByRole("checkbox", { name: /I accept the terms of purchase/ }));

    await user.dblClick(payButton());
    const paying = screen.getByRole("button", { name: "Paying…" });
    expect(paying.getAttribute("aria-disabled")).toBe("true");
    expect(payOrder).toHaveBeenCalledTimes(1);
    await act(async () => {
      answer({ error: "CONFLICT" });
      await Promise.resolve();
    });
    screen.getByRole("alert");

    await user.click(payButton());
    expect(payOrder).toHaveBeenCalledTimes(2);
    expect(payOrder.mock.calls[1]?.[0].key).toBe(payOrder.mock.calls[0]?.[0].key);
    await act(async () => {
      answer({ error: "CONFLICT" });
      await Promise.resolve();
    });

    await user.type(screen.getByLabelText("Email for tickets"), "x");
    await user.click(payButton());
    expect(payOrder).toHaveBeenCalledTimes(3);
    expect(payOrder.mock.calls[2]?.[0].key).not.toBe(payOrder.mock.calls[0]?.[0].key);
  });
});
