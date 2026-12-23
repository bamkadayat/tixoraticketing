import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, type MockInstance, vi } from "vitest";
import { api, ApiRequestError, type Session } from "@/lib/api";
import { SignInPage } from "@/features/sign-in/sign-in-page";

const push = vi.fn<(href: string) => void>();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

const session: Session = {
  user: { id: "u1", name: "Kari", email: "kari@example.no", role: "attendee", loginMethods: ["google"] },
};

let signIn: MockInstance<typeof api.signIn>;
let requestMagicLink: MockInstance<typeof api.requestMagicLink>;
let signInDemo: MockInstance<typeof api.signInDemo>;

beforeEach(() => {
  signIn = vi.spyOn(api, "signIn").mockResolvedValue(session);
  requestMagicLink = vi.spyOn(api, "requestMagicLink").mockResolvedValue(undefined);
  signInDemo = vi
    .spyOn(api, "signInDemo")
    .mockImplementation((role) => Promise.resolve({ user: { ...session.user, role } }));
});

afterEach(() => {
  vi.restoreAllMocks();
  push.mockReset();
});

async function signInWithGoogle(next: string | undefined) {
  const user = userEvent.setup();
  const { unmount } = render(<SignInPage next={next} error={undefined} />);
  await user.click(screen.getByRole("button", { name: /continue with google/i }));
  unmount();
}

describe("SignInPage", () => {
  it("F10-T1 each button calls the right method", async () => {
    const user = userEvent.setup();
    render(<SignInPage next={undefined} error={undefined} />);

    await user.click(screen.getByRole("button", { name: /continue with google/i }));
    expect(signIn).toHaveBeenCalledWith("google");
    expect(requestMagicLink).not.toHaveBeenCalled();

    await user.type(screen.getByLabelText("Email address"), "kari@example.no");
    await user.click(screen.getByRole("button", { name: "Email me a sign-in link" }));
    expect(requestMagicLink).toHaveBeenCalledWith("kari@example.no", undefined);
    expect(signIn).toHaveBeenCalledTimes(1);
    expect(signInDemo).not.toHaveBeenCalled();
  });

  it("F10-T1 each demo button signs in to its role and goes to that role's home", async () => {
    const user = userEvent.setup();
    for (const [role, home] of [
      ["attendee", "/tickets"],
      ["organizer", "/organizer"],
      ["owner", "/owner/operations"],
    ] as const) {
      const { unmount } = render(<SignInPage next={undefined} error={undefined} />);
      await user.click(screen.getByRole("button", { name: `Try as ${role}` }));
      expect(signInDemo).toHaveBeenLastCalledWith(role);
      expect(push).toHaveBeenLastCalledWith(home);
      unmount();
    }
    expect(signIn).not.toHaveBeenCalled();
  });

  it("F10-T1 explains that demo accounts are off when the API has none", async () => {
    signInDemo.mockRejectedValue(new ApiRequestError({ code: "NOT_FOUND", message: "Not found" }));
    const user = userEvent.setup();
    render(<SignInPage next={undefined} error={undefined} />);
    await user.click(screen.getByRole("button", { name: "Try as owner" }));
    expect(screen.queryByRole("button", { name: /try as/i })).toBeNull();
    expect(document.activeElement).toBe(screen.getByText(/demo accounts aren.t available/i));
    expect(push).not.toHaveBeenCalled();
  });

  it("F10-T3 goes to next on this site and rejects external URLs", async () => {
    await signInWithGoogle("/events/winter-light/checkout?step=tickets");
    expect(push).toHaveBeenLastCalledWith("/events/winter-light/checkout?step=tickets");

    for (const external of [
      "https://evil.example",
      "//evil.example",
      "/\\evil.example",
      "javascript:alert(1)",
    ]) {
      await signInWithGoogle(external);
      expect(push).toHaveBeenLastCalledWith("/tickets");
    }
    expect(push).toHaveBeenCalledTimes(5);
  });

  it("F10-T3 hands next to the email link and to the demo sign-in", async () => {
    const next = "/events/winter-light/checkout";
    const user = userEvent.setup();
    render(<SignInPage next={next} error={undefined} />);
    await user.click(screen.getByRole("button", { name: "Try as organizer" }));
    expect(push).toHaveBeenLastCalledWith(next);

    await user.type(screen.getByLabelText("Email address"), "kari@example.no");
    await user.click(screen.getByRole("button", { name: "Email me a sign-in link" }));
    expect(requestMagicLink).toHaveBeenCalledWith("kari@example.no", next);
  });

  it("F10-T4 shows the error from the query string above the options", () => {
    render(<SignInPage next={undefined} error="expired" />);
    const alert = screen.getByRole("alert");
    expect(alert.textContent).toMatch(/link has expired/i);
    const google = screen.getByRole("button", { name: /continue with google/i });
    expect(alert.compareDocumentPosition(google) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});
