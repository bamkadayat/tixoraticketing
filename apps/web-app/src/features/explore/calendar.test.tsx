import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CalendarResults } from "@/features/explore/calendar-results";
import { parseExploreUrl } from "@/features/explore/explore-url";

/* Only the clock is fake; the mock API's delay still runs. */
beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2027-01-14T12:00:00Z"));
});
afterEach(() => {
  vi.useRealTimers();
});

async function renderJanuary() {
  render(await CalendarResults({ filters: parseExploreUrl({ view: "calendar" }) }));
  return screen.getByRole("grid", { name: "January 2027" });
}

describe("Explore calendar", () => {
  it("F2-T3 shows events on the right days", async () => {
    const grid = await renderJanuary();
    expect(within(grid).getAllByRole("columnheader")[0]?.getAttribute("abbr")).toBe("Monday");
    /* 1 January 2027 is a Friday: the fifth column when weeks start on Monday. */
    const firstWeek = within(grid).getAllByRole("row")[1];
    expect(
      within(firstWeek ?? grid)
        .getAllByRole("gridcell")[4]
        ?.getAttribute("aria-label"),
    ).toBe("January 1, no events");
    const day = (label: string) => within(grid).getByRole("gridcell", { name: label });
    expect(within(day("January 16, 1 event")).getByRole("link").textContent).toBe(
      "Nattlys Trio – Winter Session",
    );
    expect(within(day("January 17, 1 event")).getByRole("link").textContent).toMatch(/^Havsalt/);
    for (const date of ["January 29", "January 30", "January 31"]) {
      expect(within(day(`${date}, 1 event`)).getByRole("link").textContent).toBe("Winter Light Festival");
    }
    expect(within(day("January 28, no events")).queryByRole("link")).toBeNull();
    expect(day("January 14, today, no events").getAttribute("aria-current")).toBe("date");
  });

  it("F2-T5 arrow keys move between calendar days", async () => {
    const grid = await renderJanuary();
    const day = (n: number) =>
      within(grid).getByRole("gridcell", { name: new RegExp(`^January ${String(n)},`) });
    expect(day(14).tabIndex).toBe(0);
    act(() => {
      day(14).focus();
    });
    fireEvent.keyDown(document.activeElement ?? grid, { key: "ArrowRight" });
    expect(document.activeElement).toBe(day(15));
    expect(day(15).tabIndex).toBe(0);
    expect(day(14).tabIndex).toBe(-1);
    fireEvent.keyDown(day(15), { key: "ArrowDown" });
    expect(document.activeElement).toBe(day(22));
    fireEvent.keyDown(day(22), { key: "ArrowLeft" });
    fireEvent.keyDown(day(21), { key: "ArrowUp" });
    expect(document.activeElement).toBe(day(14));
    expect(grid.querySelectorAll('td[tabindex="0"]')).toHaveLength(1);

    act(() => {
      day(3).focus();
    });
    fireEvent.keyDown(day(3), { key: "ArrowUp" });
    expect(document.activeElement).toBe(day(3));
    act(() => {
      day(31).focus();
    });
    fireEvent.keyDown(day(31), { key: "ArrowRight" });
    expect(document.activeElement).toBe(day(31));
    expect(day(31).tabIndex).toBe(0);
    expect(grid.querySelectorAll('td[tabindex="0"]')).toHaveLength(1);
  });
});
