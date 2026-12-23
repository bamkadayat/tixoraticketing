import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { SearchForm } from "@/features/home/search-form";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

describe("SearchForm", () => {
  beforeEach(() => {
    push.mockClear();
  });

  it("F1-T1 search form builds the right URL", async () => {
    const user = userEvent.setup();
    render(<SearchForm />);
    const form = screen.getByRole("search");
    expect(form).toHaveProperty("action", expect.stringMatching(/\/events$/));
    expect(form.getAttribute("method")).toBe("get");

    await user.type(screen.getByLabelText("Search events"), "jazz");
    await user.selectOptions(screen.getByLabelText("Location"), "Bergen");
    await user.click(screen.getByRole("button", { name: "Search" }));
    expect(push).toHaveBeenLastCalledWith("/events?q=jazz&city=Bergen");

    await user.clear(screen.getByLabelText("Search events"));
    await user.selectOptions(screen.getByLabelText("Location"), "All of Norway");
    await user.click(screen.getByRole("button", { name: "Search" }));
    expect(push).toHaveBeenLastCalledWith("/events");

    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-23T12:00:00Z"));
    await user.selectOptions(screen.getByLabelText("Date"), "This weekend");
    await user.click(screen.getByRole("button", { name: "Search" }));
    vi.useRealTimers();
    expect(push).toHaveBeenLastCalledWith("/events?from=2026-12-25&to=2026-12-27");
  });
});
