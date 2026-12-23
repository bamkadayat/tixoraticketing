import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import type { Event, Order, OrderLine, OrderStatus } from "@tixora/shared";
import { DoneStep } from "@/features/checkout/done-step";
import { StepHeading } from "@/features/checkout/step-heading";
import { headingOf } from "@/features/checkout/steps";

type HoldInput = { eventId: string; dateId: string; lines: OrderLine[]; key: string };
const holdTickets = vi.fn<(input: HoldInput) => Promise<{ holdId: string }>>(() =>
  Promise.resolve({ holdId: "h9" }),
);
const push = vi.fn();
const refresh = vi.fn();
vi.mock("@/features/checkout/actions", () => ({ holdTickets: (i: HoldInput) => holdTickets(i) }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push, refresh }) }));

const nok = (amount: number) => ({ amount, currency: "NOK" as const });
const event = {
  id: "e3",
  slug: "winter-light-festival",
  title: "Winter Light Festival",
  dates: [{ id: "d2", startsAt: "2027-01-30T15:00:00Z", endsAt: "2027-01-30T22:00:00Z", remaining: 800 }],
  tiers: [
    { id: "general", name: "General Admission", price: nok(39_500), quantity: 1500, sold: 300 },
    { id: "vip", name: "VIP", price: nok(89_000), quantity: 100, sold: 10 },
  ],
  venue: { name: "Tøyenparken", city: "Oslo" },
  timeZone: "Europe/Oslo",
} as Event;
const orderWith = (status: OrderStatus): Order => ({
  id: "TX-48213",
  eventId: "e3",
  dateId: "d2",
  lines: [
    { tierId: "general", quantity: 2 },
    { tierId: "vip", quantity: 1 },
  ],
  total: nok(175_500),
  fee: nok(7500),
  status,
  createdAt: "2027-01-02T10:00:00Z",
});

/* jsdom joins AccentHeading's spans without the space, so the h1 is checked by its text. */
const h1 = () => screen.getByRole("heading", { level: 1 });

/* The page renders the heading and the step side by side; the heading stays mounted between renders. */
const view = (order: Order) => (
  <>
    <StepHeading title={headingOf("done", order)} confirmed={order.status === "confirmed"} />
    <DoneStep event={event} order={order} />
  </>
);

afterEach(() => {
  vi.useRealTimers();
  push.mockReset();
  refresh.mockReset();
});

it("F4-T5 the confirmation shows the order number", () => {
  render(view(orderWith("confirmed")));
  expect(h1().textContent).toBe("Purchase confirmed!");
  expect(screen.getByRole("heading", { level: 2, name: "Order #TX-48213" })).toBeDefined();
});

it("F4-T5 a real order's UUID shows as a short reference; a mock id stays as it is", () => {
  const { unmount } = render(view({ ...orderWith("confirmed"), id: "a4de37d6-3df1-40d9-9a7b-fce84d6d8643" }));
  expect(screen.getByRole("heading", { level: 2, name: "Order #A4DE37D6" })).toBeDefined();
  unmount();
  render(view(orderWith("confirmed")));
  expect(screen.getByRole("heading", { level: 2, name: "Order #TX-48213" })).toBeDefined();
});

it("F4-T7 a pending order shows a waiting state, polls, then shows the confirmation", async () => {
  vi.useFakeTimers();
  const { rerender } = render(view(orderWith("pending_payment")));
  expect(h1().textContent).toBe("Confirming your payment");
  expect(screen.getByRole("status").textContent).toContain("Order TX-48213");

  await act(async () => {
    await vi.advanceTimersByTimeAsync(1999);
  });
  expect(refresh).not.toHaveBeenCalled();
  await act(async () => {
    await vi.advanceTimersByTimeAsync(1);
  });
  expect(refresh).toHaveBeenCalledTimes(1);

  rerender(view(orderWith("confirmed")));
  expect(h1().textContent).toBe("Purchase confirmed!");
  expect(document.activeElement).toBe(h1());
  expect(screen.queryByRole("status")).toBeNull();
});

it("F4-T7 a failed order shows the reason, and Try again holds the same tickets and goes to step 2", async () => {
  const user = userEvent.setup();
  render(view(orderWith("failed")));
  expect(h1().textContent).toBe("Payment failed");
  expect(screen.getByText("Your payment didn't go through, and your tickets were released.")).toBeDefined();

  await user.click(screen.getByRole("button", { name: "Try again" }));
  expect(holdTickets).toHaveBeenCalledWith({
    eventId: "e3",
    dateId: "d2",
    lines: orderWith("failed").lines,
    key: expect.any(String) as string,
  });
  await vi.waitFor(() => {
    expect(push).toHaveBeenCalledWith("/events/winter-light-festival/checkout?step=pay&hold=h9");
  });
});
