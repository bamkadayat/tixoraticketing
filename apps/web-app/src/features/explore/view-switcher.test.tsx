import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ExploreResults } from "@/features/explore/explore-results";
import { parseExploreUrl } from "@/features/explore/explore-url";
import { ViewSwitcher } from "@/features/explore/view-switcher";

const push = vi.fn<(href: string) => void>();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push, replace: vi.fn() }) }));

describe("Explore view switcher", () => {
  it("F2-T2 switching views keeps the filters", async () => {
    const before = parseExploreUrl({ q: "a", city: "Bergen", stepFree: "true", sort: "price" });
    render(<ViewSwitcher filters={before} />);
    expect(screen.getByRole("button", { name: "Grid" }).getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(screen.getByRole("button", { name: "List" }));
    expect(push).toHaveBeenCalledOnce();
    const href = push.mock.calls[0]?.[0] ?? "";
    expect(href).toBe("/events?q=a&city=Bergen&stepFree=true&sort=price&view=list");

    const after = parseExploreUrl(Object.fromEntries(new URL(href, "http://x").searchParams));
    render(await ExploreResults({ filters: after }));
    expect(screen.getByRole("status").textContent).toBe("Showing 1 event");
    expect(screen.getByRole("link", { name: "Get tickets for Fjordklang – Grieg in Winter" })).toBeDefined();
    expect(screen.queryByRole("link", { name: /Havsalt/ })).toBeNull();
  });
});
