import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { NewsletterForm } from "@/features/home/newsletter-form";

describe("NewsletterForm", () => {
  it("F1-T6 newsletter validates the email and never claims a signup", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const user = userEvent.setup();
    render(<NewsletterForm />);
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
    expect(field.getAttribute("aria-invalid")).toBe("false");
    expect(fetchSpy).not.toHaveBeenCalled();
    fetchSpy.mockRestore();
  });
});
