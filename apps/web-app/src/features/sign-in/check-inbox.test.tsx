import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { api } from "@/lib/api";
import { SignInPage } from "@/features/sign-in/sign-in-page";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("Email sign-in", () => {
  it("F10-T2 validates the email, sends once and shows Check your inbox with a resend after 30 s", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    let finish = () => {};
    const send = vi.spyOn(api, "requestMagicLink").mockImplementation(
      () =>
        new Promise<void>((resolve) => {
          finish = resolve;
        }),
    );
    const user = userEvent.setup({ advanceTimers: (ms) => vi.advanceTimersByTime(ms) });
    render(<SignInPage next="/events/winter-light" error={undefined} />);
    const field = screen.getByLabelText("Email address");
    const submit = screen.getByRole("button", { name: "Email me a sign-in link" });

    await user.type(field, "kari@");
    await user.click(submit);
    const error = screen.getByRole("alert");
    expect(error.textContent).toMatch(/enter an email address/i);
    expect(field.getAttribute("aria-invalid")).toBe("true");
    expect(field.getAttribute("aria-describedby")).toContain(error.id);
    expect(send).not.toHaveBeenCalled();

    await user.type(field, "example.no");
    await user.click(submit);
    const pending = screen.getByRole("button", { name: "Sending…" });
    expect(pending.hasAttribute("disabled")).toBe(true);
    await user.click(pending);
    expect(send).toHaveBeenCalledTimes(1);

    await act(() => {
      finish();
      return Promise.resolve();
    });
    expect(screen.getByRole("heading", { name: "Check your inbox" })).toBeTruthy();
    expect(screen.getByText("kari@example.no")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Use another method" })).toBeTruthy();

    expect(screen.queryByRole("button", { name: "Send a new link" })).toBeNull();
    act(() => {
      vi.advanceTimersByTime(29_000);
    });
    expect(screen.queryByRole("button", { name: "Send a new link" })).toBeNull();
    act(() => {
      vi.advanceTimersByTime(1_000);
    });
    await user.click(screen.getByRole("button", { name: "Send a new link" }));
    await act(() => {
      finish();
      return Promise.resolve();
    });
    expect(send).toHaveBeenLastCalledWith("kari@example.no", "/events/winter-light");
    expect(screen.getByRole("status").textContent).toBe("We sent a new link.");
    /* The button is gone, so focus moves to the note in its place instead of being lost (#326). */
    expect(document.activeElement).toBe(screen.getByText(/ask for a new link after 30 seconds/i));
  });
});
