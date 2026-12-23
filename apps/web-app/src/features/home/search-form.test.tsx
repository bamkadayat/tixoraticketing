import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { SearchForm } from "@/features/home/search-form";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

/* The picker's panel is lazy loaded; loading it up front keeps the first open from timing out. */
beforeAll(async () => {
  await import("@/components/common/date-range-panel");
});

beforeEach(() => {
  push.mockClear();
  /* Wednesday 23 December 2026 in Oslo */
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-12-23T12:00:00Z"));
  vi.stubGlobal("matchMedia", () => ({
    matches: true,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }));
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const search = () => screen.getByRole("button", { name: "Search" });
const dateTrigger = () => screen.getByRole("button", { name: /^Date:/ });

async function openDates(user: ReturnType<typeof userEvent.setup>) {
  await user.click(dateTrigger());
  await screen.findByLabelText("Start date");
}

describe("SearchForm", () => {
  it("F1-T1 search form builds the right URL", async () => {
    const user = userEvent.setup();
    render(<SearchForm />);
    const form = screen.getByRole("search");
    expect(form).toHaveProperty("action", expect.stringMatching(/\/events$/));
    expect(form.getAttribute("method")).toBe("get");

    await user.type(screen.getByLabelText("Search events"), "jazz");
    await user.selectOptions(screen.getByLabelText("Location"), "Bergen");
    await user.click(search());
    expect(push).toHaveBeenLastCalledWith("/events?q=jazz&city=Bergen");

    await user.clear(screen.getByLabelText("Search events"));
    await user.selectOptions(screen.getByLabelText("Location"), "All of Norway");
    await user.click(search());
    expect(push).toHaveBeenLastCalledWith("/events");

    await openDates(user);
    await user.click(screen.getByRole("button", { name: /^Saturday, 26 December 2026/ }));
    await user.click(screen.getByRole("button", { name: /^Monday, 28 December 2026/ }));
    await user.click(screen.getByRole("button", { name: "Apply" }));
    await user.click(search());
    expect(push).toHaveBeenLastCalledWith("/events?from=2026-12-26&to=2026-12-28");
  });

  it("F1-T7 a quick date option goes to Explore as from and to", async () => {
    const user = userEvent.setup();
    render(<SearchForm />);
    await openDates(user);
    await user.click(screen.getByRole("button", { name: "This weekend" }));
    await user.click(screen.getByRole("button", { name: "Apply" }));
    await user.click(search());
    expect(push).toHaveBeenLastCalledWith("/events?from=2026-12-25&to=2026-12-27");
  });

  it("F1-T8 the date field is disabled while Near me is locating", async () => {
    let answer: PositionErrorCallback = () => undefined;
    /* "Near me" is the default location; its answer waits until the test calls it. */
    vi.stubGlobal("navigator", {
      geolocation: {
        getCurrentPosition: (_found: PositionCallback, failed: PositionErrorCallback) => {
          answer = failed;
        },
      },
    });
    const user = userEvent.setup();
    render(<SearchForm />);
    await user.click(search());
    expect(dateTrigger()).toHaveProperty("disabled", true);

    answer({ code: 1 } as GeolocationPositionError);
    await screen.findByRole("button", { name: "Search" });
    expect(dateTrigger()).toHaveProperty("disabled", false);
  });
});
