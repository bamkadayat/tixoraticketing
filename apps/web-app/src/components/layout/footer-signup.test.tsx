import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { FooterSignup } from "@/components/layout/footer-signup";

/* Home is the page that used to hide the signup (#284), so the test renders as if on "/" (#301). */
vi.mock("next/navigation", () => ({ usePathname: () => "/" }));

describe("FooterSignup", () => {
  it("F0-T5 footer signup is UI only, never claims success and shows on home", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const user = userEvent.setup();
    render(<FooterSignup />);
    expect(screen.getByRole("heading", { name: "Get event updates" })).toBeTruthy();
    const field = screen.getByLabelText("Email for event updates");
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
  });
});
