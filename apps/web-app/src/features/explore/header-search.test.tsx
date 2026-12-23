import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { parseExploreUrl, type ExploreQuery } from "@/features/explore/explore-url";
import { FiltersForm } from "@/features/explore/filters-form";
import { HeaderSearch } from "@/features/explore/header-search";

const push = vi.fn<(href: string) => void>();
const replace = vi.fn<(href: string) => void>();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push, replace }) }));

afterEach(() => {
  vi.unstubAllGlobals();
});

/* The header search and the desktop sidebar, both rendered from the same URL like on the page. */
function Page({ filters }: { filters: ExploreQuery }) {
  return (
    <>
      <HeaderSearch filters={filters} />
      <FiltersForm filters={filters} apply="change" />
    </>
  );
}

const fromHref = (href: string) =>
  parseExploreUrl(Object.fromEntries(new URL(href, "http://x").searchParams));

describe("Explore header search", () => {
  it("F2-T1 the header city and the sidebar city agree", () => {
    vi.stubGlobal(
      "ResizeObserver",
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    );
    vi.stubGlobal("matchMedia", () => ({
      matches: true,
      addEventListener: () => {},
      removeEventListener: () => {},
    }));
    const view = render(<Page filters={fromHref("/events?category=concert&city=Bergen&sort=price")} />);
    const headerCity = screen.getByRole<HTMLSelectElement>("combobox", { name: "City" });
    expect(headerCity.value).toBe("Bergen");
    expect(screen.getByRole<HTMLInputElement>("radio", { name: "Bergen" }).checked).toBe(true);

    fireEvent.click(screen.getByRole("radio", { name: "Oslo" }));
    const href = replace.mock.calls[0]?.[0] ?? "";
    expect(href).toBe("/events?category=concert&city=Oslo&sort=price");
    view.rerender(<Page filters={fromHref(href)} />);
    expect(headerCity.value).toBe("Oslo");

    fireEvent.change(screen.getByRole("searchbox", { name: "Search events" }), {
      target: { value: "jazz" },
    });
    fireEvent.change(headerCity, { target: { value: "Tromsø" } });
    fireEvent.click(screen.getByRole("button", { name: "Search" }));
    expect(push).toHaveBeenCalledWith("/events?q=jazz&category=concert&city=Troms%C3%B8&sort=price");
  });
});
