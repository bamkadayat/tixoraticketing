import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ExploreResults } from "@/features/explore/explore-results";
import { parseExploreUrl } from "@/features/explore/explore-url";
import { FiltersForm } from "@/features/explore/filters-form";

const replace = vi.fn<(href: string) => void>();
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace, push: vi.fn() }) }));

/* The slider measures its handle; jsdom has no ResizeObserver. */
beforeEach(() => {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
});
afterEach(() => {
  vi.unstubAllGlobals();
});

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

  it("F2-T1 the price slider sets the maximum price", () => {
    replace.mockClear();
    const view = render(<FiltersForm filters={{ q: "a", sort: "date" }} apply="change" />);
    const slider = screen.getByRole("slider", { name: "Maximum price" });
    expect(slider.getAttribute("aria-valuetext")).toBe("Any price");
    fireEvent.keyDown(slider, { key: "ArrowLeft" });
    expect(replace).toHaveBeenLastCalledWith("/events?q=a&maxPrice=100000", { scroll: false });
    /* The page renders again with the new URL; the next step starts from there. */
    view.rerender(<FiltersForm filters={{ q: "a", maxPrice: 100000, sort: "date" }} apply="change" />);
    expect(slider.getAttribute("aria-valuetext")).toBe("Up to NOK\u00a01\u00a0000");
    fireEvent.keyDown(slider, { key: "ArrowLeft" });
    expect(replace).toHaveBeenLastCalledWith("/events?q=a&maxPrice=90000", { scroll: false });
    fireEvent.keyDown(slider, { key: "Home" });
    expect(replace).toHaveBeenLastCalledWith("/events?q=a&maxPrice=10000", { scroll: false });
    expect(slider.getAttribute("aria-valuetext")).toBe("Up to NOK\u00a0100");
    fireEvent.keyDown(slider, { key: "End" });
    expect(replace).toHaveBeenLastCalledWith("/events?q=a", { scroll: false });
    expect(replace).toHaveBeenCalledTimes(4);
  });
});
