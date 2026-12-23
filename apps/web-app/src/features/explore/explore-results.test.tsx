import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { DateRangeChip } from "@/features/explore/date-range-chip";
import { ExploreResults } from "@/features/explore/explore-results";
import { parseExploreUrl } from "@/features/explore/explore-url";
import { ResultsBoundary } from "@/features/explore/results-boundary";

function FailingResults(): never {
  throw new Error("Forced error (mockError=1)");
}

describe("Explore results", () => {
  it("F2-T1 a dated grid URL keeps its range", async () => {
    const filters = parseExploreUrl({ from: "2027-01-16", to: "2027-01-17", sort: "price" });
    render(<DateRangeChip filters={filters} />);
    render(await ExploreResults({ filters }));
    expect(screen.getByRole("status").textContent).toBe("Showing 2 events");
    expect(screen.getByRole("link", { name: /Havsalt/ })).toBeDefined();
    expect(screen.queryByRole("link", { name: /Winter Light Festival/ })).toBeNull();
    const chip = screen.getByRole("link", { name: /^Remove date filter: Jan 16\s–\s17$/ });
    expect(chip.getAttribute("href")).toBe("/events?sort=price");
  });

  it("F2-T4 shows the empty state with Clear filters", async () => {
    render(await ExploreResults({ filters: { q: "zzz", city: "Bergen", sort: "price" } }));
    expect(screen.getByRole("status").textContent).toBe("No events found");
    expect(screen.getByRole("heading", { name: "No events match your search" })).toBeDefined();
    expect(screen.getByRole("link", { name: "Clear filters" }).getAttribute("href")).toBe(
      "/events?sort=price",
    );
  });

  it("F2-T4 shows the error state with Try again", () => {
    /* React logs every caught render error; keep the test output clean. */
    const logError = vi.spyOn(console, "error").mockImplementation(() => undefined);
    render(
      <ResultsBoundary url="/events">
        <FailingResults />
      </ResultsBoundary>,
    );
    expect(screen.getByRole("heading", { name: "Could not load events" })).toBeDefined();
    expect(screen.getByRole("button", { name: "Try again" })).toBeDefined();
    logError.mockRestore();
  });
});
