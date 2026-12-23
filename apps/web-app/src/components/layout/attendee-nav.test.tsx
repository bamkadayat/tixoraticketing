import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AttendeeNav } from "./attendee-nav";

const url = { path: "/", query: "" };
vi.mock("next/navigation", () => ({
  usePathname: () => url.path,
  useSearchParams: () => new URLSearchParams(url.query),
}));

const cases = [
  ["/", "", null],
  ["/events", "", "Explore"],
  ["/events/nattlys-trio", "", "Explore"],
  ["/events", "view=calendar", "Calendar"],
  ["/tickets", "", "My tickets"],
] as const;

describe("AttendeeNav", () => {
  it("F0-T15 marks only the current link with aria-current", () => {
    for (const [path, query, current] of cases) {
      Object.assign(url, { path, query });
      const { unmount } = render(<AttendeeNav />);
      const nav = screen.getByRole("navigation", { name: "Main" });
      const marked = [...nav.querySelectorAll('[aria-current="page"]')].map((link) => link.textContent);
      expect(marked, `${path}?${query}`).toEqual(current ? [current] : []);
      unmount();
    }
  });
});
