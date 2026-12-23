import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { FooterSignup } from "@/components/layout/footer-signup";

const pathname = vi.hoisted(() => ({ current: "/events" }));
vi.mock("next/navigation", () => ({ usePathname: () => pathname.current }));

describe("FooterSignup", () => {
  it("F0-T5 footer signup is UI only, never claims success and is absent on home", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const user = userEvent.setup();
    const { unmount } = render(<FooterSignup />);
    const field = screen.getByLabelText("Email address");
    const subscribe = screen.getByRole("button", { name: "Subscribe" });

    await user.type(field, "not-an-email");
    await user.click(subscribe);
    expect(screen.getByRole("status").textContent).toMatch(/enter an email address/i);
    expect(field.getAttribute("aria-invalid")).toBe("true");
    expect(document.activeElement).toBe(field);

    await user.clear(field);
    await user.type(field, "kari@example.no");
    await user.click(subscribe);
    const note = screen.getByRole("status").textContent;
    expect(note).toMatch(/isn't open yet/i);
    expect(note).not.toMatch(/subscribed|thank/i);
    expect(fetchSpy).not.toHaveBeenCalled();
    fetchSpy.mockRestore();
    unmount();

    pathname.current = "/";
    render(<FooterSignup />);
    expect(screen.queryByRole("heading", { name: "Get event updates" })).toBeNull();
    expect(screen.queryByLabelText("Email address")).toBeNull();
  });
});
