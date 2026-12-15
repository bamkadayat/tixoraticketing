"use client";

import { useRef, useState, type FocusEvent, type KeyboardEvent } from "react";
import { CalendarCell } from "@/features/explore/calendar-cell";
import type { CalendarDay } from "@/features/explore/calendar-month";

type CalendarGridProps = { weeks: (CalendarDay | null)[][]; startDay: number; label: string };

const weekdays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const steps: Partial<Record<string, number>> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };

const dayOf = (target: EventTarget) =>
  target instanceof Element ? Number(target.closest<HTMLElement>("td[data-day]")?.dataset.day) : NaN;

/* A native table with the grid role, only because arrow keys move between days (F2-AC4): without the
   role, screen readers keep the arrow keys for themselves. One day is in the tab order (roving
   tabindex, moved by onFocus); the arrows stop at the first and last day of the month. */
export function CalendarGrid({ weeks, startDay, label }: CalendarGridProps) {
  const [active, setActive] = useState(startDay);
  const table = useRef<HTMLTableElement>(null);
  const lastDay = weeks.flat().filter((day) => day !== null).length;

  function onKeyDown(event: KeyboardEvent<HTMLTableElement>) {
    const step = steps[event.key];
    const from = dayOf(event.target);
    if (step === undefined || Number.isNaN(from)) return;
    event.preventDefault();
    const to = from + step;
    if (to < 1 || to > lastDay) return;
    table.current?.querySelector<HTMLElement>(`td[data-day="${String(to)}"]`)?.focus();
  }

  function onFocus(event: FocusEvent<HTMLTableElement>) {
    const day = dayOf(event.target);
    if (!Number.isNaN(day)) setActive(day);
  }

  return (
    <table
      ref={table}
      role="grid"
      aria-label={label}
      onKeyDown={onKeyDown}
      onFocus={onFocus}
      className="w-full table-fixed border-collapse"
    >
      <thead>
        <tr className="bg-gray-50">
          {weekdays.map((weekday) => (
            <th
              key={weekday}
              scope="col"
              abbr={weekday}
              className="p-2 text-left text-sm font-semibold text-muted"
            >
              {weekday.slice(0, 3)}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {weeks.map((week) => (
          <tr key={week.find((day) => day !== null)?.day}>
            {week.map((day, i) =>
              day === null ? (
                <td key={`pad-${String(i)}`} role="gridcell" className="border border-gray-200 bg-gray-50" />
              ) : (
                <CalendarCell key={day.day} day={day} active={day.day === active} />
              ),
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
