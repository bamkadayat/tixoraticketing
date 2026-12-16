import { act, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import type { Event, Hold } from "@tixora/shared";
import { PayStep } from "@/features/checkout/pay-step";

const releaseHold = vi.fn<(id: string) => Promise<void>>(() => Promise.resolve());
const replace = vi.fn();
vi.mock("@/features/checkout/actions", () => ({ releaseHold: (id: string) => releaseHold(id) }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), replace }) }));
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
const now = Date.parse("2027-01-30T12:00:00Z");
const hold: Hold = {
  id: "h1",
  eventId: "e3",
  dateId: "d2",
  lines: [{ tierId: "general", quantity: 2 }],
  fee: nok(5000),
  expiresAt: new Date(now + (5 * 60 + 3) * 1000).toISOString(),
};
const quote = { subtotal: nok(79_000), fee: nok(5000), total: nok(84_000) };

const wait = (ms: number) =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });

afterEach(() => {
  vi.useRealTimers();
});

it("F4-T2 the countdown is announced only at 5:00, 2:00 and 0, then releases the hold and goes back to step 1", async () => {
  vi.useFakeTimers({ now });
  render(<PayStep event={event} hold={hold} date={date} quote={quote} prefill={{ name: "", email: "" }} />);
  const status = screen.getByRole("status");
  screen.getByText("05:03");
  expect(status.textContent).toBe("");

  await wait(2000);
  screen.getByText("05:01");
  expect(status.textContent).toBe("");
  await wait(1000);
  expect(status.textContent).toBe("5 minutes left to pay");
  await wait(179_000);
  screen.getByText("02:01");
  expect(status.textContent).toBe("5 minutes left to pay");
  await wait(1000);
  expect(status.textContent).toBe("2 minutes left to pay");
  await wait(119_000);
  expect(status.textContent).toBe("2 minutes left to pay");
  expect(releaseHold).not.toHaveBeenCalled();

  await wait(1000);
  expect(status.textContent).toBe("Time is up. Your tickets were released.");
  expect(screen.getByRole("button", { name: /^Pay NOK/ }).getAttribute("aria-disabled")).toBe("true");
  await wait(5000);
  expect(releaseHold).toHaveBeenCalledTimes(1);
  expect(releaseHold).toHaveBeenCalledWith("h1");
  expect(replace).toHaveBeenCalledTimes(1);
  expect(replace).toHaveBeenCalledWith(
    "/events/winter-light-festival/checkout?step=tickets&released=1&date=d2&tickets=general:2",
  );
});
