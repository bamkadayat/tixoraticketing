import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CheckoutOverlay } from "@/features/checkout/checkout-overlay";

const replace = vi.fn<(href: string) => void>();
const releaseHold = vi.fn<(id: string) => Promise<void>>();
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace, push: vi.fn(), prefetch: vi.fn() }) }));
vi.mock("@/features/checkout/actions", () => ({ releaseHold: (id: string) => releaseHold(id) }));

beforeEach(() => {
  replace.mockClear();
  releaseHold.mockReset().mockResolvedValue(undefined);
});

describe("Checkout overlay", () => {
  it("F4-T6 traps focus, and Escape asks before releasing the hold", async () => {
    const user = userEvent.setup();
    render(
      <>
        <a href="/">Page behind</a>
        <CheckoutOverlay eventHref="/events/nattlys" step="pay" holdId="h7">
          <input aria-label="Full name" />
        </CheckoutOverlay>
      </>,
    );
    const close = screen.getByRole("link", { name: "Close checkout" });
    const name = screen.getByLabelText("Full name");
    /* Radix skips links when it picks the first focus, so the field gets it. */
    await waitFor(() => {
      expect(document.activeElement).toBe(name);
    });
    await user.tab();
    expect(document.activeElement).toBe(close);
    await user.tab();
    expect(document.activeElement).toBe(name);
    await user.tab({ shift: true });
    expect(document.activeElement).toBe(close);
    /* The page behind is hidden from screen readers while the overlay is open. */
    expect(screen.queryByRole("link", { name: "Page behind" })).toBeNull();

    await user.keyboard("{Escape}");
    screen.getByRole("alertdialog", { name: "Leave checkout?" });
    await user.click(screen.getByRole("button", { name: "Stay" }));
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(releaseHold).not.toHaveBeenCalled();

    await user.keyboard("{Escape}");
    await user.click(screen.getByRole("button", { name: "Leave and release tickets" }));
    await waitFor(() => {
      expect(replace).toHaveBeenCalledWith("/events/nattlys");
    });
    expect(releaseHold).toHaveBeenCalledExactlyOnceWith("h7");
  });

  it("F4-T6 Escape without a hold goes straight back to the event page", async () => {
    const user = userEvent.setup();
    render(<CheckoutOverlay eventHref="/events/nattlys" step="tickets" holdId={null} />);
    await waitFor(() => {
      expect(screen.getByRole("dialog").contains(document.activeElement)).toBe(true);
    });
    await user.keyboard("{Escape}");
    expect(replace).toHaveBeenCalledExactlyOnceWith("/events/nattlys");
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(releaseHold).not.toHaveBeenCalled();
  });
});
