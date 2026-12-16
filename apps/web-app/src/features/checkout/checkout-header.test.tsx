import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CheckoutHeader } from "@/features/checkout/checkout-header";

const replace = vi.fn<(href: string) => void>();
const releaseHold = vi.fn<(id: string) => Promise<void>>();
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace, push: vi.fn(), prefetch: vi.fn() }) }));
vi.mock("@/features/checkout/actions", () => ({ releaseHold: (id: string) => releaseHold(id) }));

beforeEach(() => {
  replace.mockClear();
  releaseHold.mockReset().mockResolvedValue(undefined);
});

describe("Checkout header", () => {
  it("F4-T6 Back to event asks before releasing a hold; Stay or Escape keeps it", async () => {
    const user = userEvent.setup();
    render(<CheckoutHeader step="pay" eventHref="/events/nattlys" holdId="h7" />);
    const back = screen.getByRole("link", { name: "Back to event" });

    await user.click(back);
    screen.getByRole("alertdialog", { name: "Leave checkout?" });
    await user.click(screen.getByRole("button", { name: "Stay" }));
    expect(screen.queryByRole("alertdialog")).toBeNull();
    await waitFor(() => {
      expect(document.activeElement).toBe(back);
    });

    await user.keyboard("{Enter}");
    screen.getByRole("alertdialog", { name: "Leave checkout?" });
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("alertdialog")).toBeNull();
    await waitFor(() => {
      expect(document.activeElement).toBe(back);
    });
    expect(releaseHold).not.toHaveBeenCalled();
    expect(replace).not.toHaveBeenCalled();

    await user.click(back);
    await user.click(screen.getByRole("button", { name: "Leave and release tickets" }));
    await waitFor(() => {
      expect(replace).toHaveBeenCalledExactlyOnceWith("/events/nattlys");
    });
    expect(releaseHold).toHaveBeenCalledExactlyOnceWith("h7");
  });

  it("F4-T6 without a hold Back to event leaves at once, and Escape on the page does nothing", async () => {
    const user = userEvent.setup();
    render(<CheckoutHeader step="tickets" eventHref="/events/nattlys" holdId={null} />);
    const back = screen.getByRole("link", { name: "Back to event" });

    back.focus();
    await user.keyboard("{Escape}");
    expect(replace).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(back);

    await user.click(back);
    expect(replace).toHaveBeenCalledExactlyOnceWith("/events/nattlys");
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(releaseHold).not.toHaveBeenCalled();
  });
});
