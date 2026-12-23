import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { DateRangePicker } from "@/components/common/date-range-picker";
import type { IsoRange } from "@/components/common/date-range-values";

/* Wednesday 23 December 2026, 23:30 in Oslo: still the 23rd there, already the 24th in UTC+2 and later. */
const now = new Date("2026-12-23T22:30:00Z");

/* The panel is lazy loaded; importing it once up front keeps the first test from timing out on a busy
   machine while the calendar library loads. */
beforeAll(async () => {
  await import("@/components/common/date-range-panel");
});

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(now);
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

async function openPicker(value: IsoRange = {}) {
  const onChange = vi.fn();
  const user = userEvent.setup();
  render(<DateRangePicker label="Date" value={value} onChange={onChange} />);
  const trigger = screen.getByRole("button", { name: /^Date:/ });
  await user.click(trigger);
  await screen.findByLabelText("Start date");
  return { user, onChange, trigger };
}

const startField = () => screen.getByLabelText("Start date");
const endField = () => screen.getByLabelText("End date");
const apply = () => screen.getByRole("button", { name: "Apply" });

describe("DateRangePicker", () => {
  it("F0-T6 reads typed DD/MM/YYYY dates as days in the calendar", async () => {
    const { user } = await openPicker();
    await user.type(startField(), "24/12/2026");
    await user.type(endField(), "2/1/2027");

    expect(screen.getByRole("button", { name: /^Thursday, 24 December 2026, selected, start of range$/ }));
    expect(screen.getByRole("button", { name: /^Saturday, 2 January 2027, selected, end of range$/ }));
    expect(screen.getByRole("button", { name: /^Today, Wednesday, 23 December 2026$/ }));
  });

  it("F0-T7 shows an error for an invalid date and does not apply it", async () => {
    const { user, onChange } = await openPicker();
    await user.type(startField(), "31/02/2027");
    await user.click(apply());

    expect(screen.getByText("Enter a real date as DD/MM/YYYY")).toBeTruthy();
    expect(startField().getAttribute("aria-invalid")).toBe("true");
    expect(document.activeElement).toBe(startField());
    expect(onChange).not.toHaveBeenCalled();
  });

  it("F0-T8 rejects an end date before the start date", async () => {
    const { user, onChange } = await openPicker();
    await user.type(startField(), "30/12/2026");
    await user.type(endField(), "27/12/2026");
    await user.click(apply());

    expect(screen.getByText("End date is before the start date")).toBeTruthy();
    expect(endField().getAttribute("aria-invalid")).toBe("true");
    expect(onChange).not.toHaveBeenCalled();
  });

  it("F0-T9 fills the range from a quick option", async () => {
    const { user } = await openPicker();
    await user.click(screen.getByRole("button", { name: "This weekend" }));

    expect(startField()).toHaveProperty("value", "25/12/2026");
    expect(endField()).toHaveProperty("value", "27/12/2026");
  });

  it("F0-T10 Apply emits ISO dates and returns focus to the trigger", async () => {
    const { user, onChange, trigger } = await openPicker();
    await user.click(screen.getByRole("button", { name: /^Monday, 28 December 2026/ }));
    await user.click(screen.getByRole("button", { name: /^Sunday, 3 January 2027/ }));
    await user.click(apply());

    expect(onChange).toHaveBeenCalledExactlyOnceWith({ from: "2026-12-28", to: "2027-01-03" });
    expect(document.activeElement).toBe(trigger);
  });

  it("F0-T11 Cancel and Escape keep the value and return focus to the trigger", async () => {
    const { user, onChange, trigger } = await openPicker({ from: "2026-12-28", to: "2026-12-29" });
    await user.click(screen.getByRole("button", { name: /^Thursday, 31 December 2026/ }));
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(document.activeElement).toBe(trigger);

    await user.click(trigger);
    expect(await screen.findByLabelText("End date")).toHaveProperty("value", "29/12/2026");
    await user.type(endField(), "{Backspace}");
    await user.keyboard("{Escape}");

    expect(screen.queryByLabelText("End date")).toBeNull();
    expect(document.activeElement).toBe(trigger);
    expect(onChange).not.toHaveBeenCalled();
  });

  it("F0-T13 the trigger names an applied quick option, and dates for a custom range", async () => {
    function Controlled() {
      const [value, setValue] = useState<IsoRange>({});
      return <DateRangePicker label="Date" value={value} onChange={setValue} />;
    }
    const user = userEvent.setup();
    render(<Controlled />);
    await user.click(screen.getByRole("button", { name: /^Date: ?Any date$/ }));
    await user.click(await screen.findByRole("button", { name: "This weekend" }));
    await user.click(apply());
    expect(screen.getByRole("button", { name: /^Date: ?This weekend$/ })).toBeTruthy();

    await user.click(screen.getByRole("button", { name: /^Date: ?This weekend$/ }));
    await user.clear(await screen.findByLabelText("Start date"));
    await user.type(startField(), "26/12/2026");
    await user.clear(endField());
    await user.type(endField(), "28/12/2026");
    await user.click(apply());
    expect(screen.getByRole("button", { name: /^Date: ?Dec 26\s–\s28$/ })).toBeTruthy();
  });

  it("F0-T14 a disabled picker does not open", async () => {
    const user = userEvent.setup();
    render(<DateRangePicker label="Date" value={{}} onChange={vi.fn()} disabled />);
    const trigger = screen.getByRole("button", { name: /^Date: ?Any date$/ });
    await user.click(trigger);

    expect(trigger).toHaveProperty("disabled", true);
    expect(screen.queryByLabelText("Start date")).toBeNull();
  });
});
