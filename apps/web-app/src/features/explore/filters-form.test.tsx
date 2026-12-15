import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ExploreResults } from "@/features/explore/explore-results";
import { parseExploreUrl } from "@/features/explore/explore-url";
import { FiltersForm } from "@/features/explore/filters-form";

const replace = vi.fn<(href: string) => void>();
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace, push: vi.fn() }) }));

describe("Explore filters", () => {
  it("F2-T1 a filter updates the URL and the results", async () => {
    const before = { q: "a", sort: "price" } as const;
    render(<FiltersForm filters={before} apply="change" />);
    fireEvent.click(screen.getByRole("radio", { name: "Bergen" }));
    expect(replace).toHaveBeenCalledOnce();
    const href = replace.mock.calls[0]?.[0] ?? "";
    expect(href).toBe("/events?q=a&city=Bergen&sort=price");

    render(
      await ExploreResults({
        filters: parseExploreUrl(Object.fromEntries(new URL(href, "http://x").searchParams)),
      }),
    );
    expect(screen.getByRole("status").textContent).toBe("Showing 2 events");
    expect(screen.getByRole("link", { name: /Havsalt/ })).toBeDefined();
    expect(screen.queryByRole("link", { name: /Nattlys Trio/ })).toBeNull();
  });
});
