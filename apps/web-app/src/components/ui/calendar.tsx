"use client";

import * as React from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { DayPicker, labelDayButton, type ClassNames, type Formatters, type Labels } from "react-day-picker";
import { enGB } from "react-day-picker/locale";

const OSLO = "Europe/Oslo";

const navButton =
  "pointer-events-auto flex size-10 items-center justify-center rounded-control text-blue-dark outline-none hover:bg-gray-50 focus-visible:ring-3 focus-visible:ring-ring aria-disabled:invisible";

/* Flat and on tokens (R-DESIGN). Selected ends are filled, the days between tinted, today underlined, past
   days faded. The underline and the "Today" / "selected" words in the day names mean colour is never the
   only signal (R-A11Y-5). */
const classNames: Partial<ClassNames> = {
  root: "w-fit",
  months: "relative flex flex-col gap-6 sm:flex-row sm:gap-8",
  month: "flex flex-col gap-2",
  nav: "pointer-events-none absolute inset-x-0 top-0 z-10 flex h-10 items-center justify-between",
  button_previous: navButton,
  button_next: navButton,
  month_caption: "flex h-10 items-center justify-center",
  caption_label: "font-heading text-base font-semibold text-primary",
  month_grid: "border-collapse",
  weekday: "h-9 w-10 text-sm font-semibold text-primary",
  /* Empty cells for other months' days never take the range's tint (#298). */
  day: "p-0 text-center data-outside:bg-transparent",
  day_button:
    "mx-auto flex size-10 items-center justify-center rounded-control text-base font-medium text-primary outline-none hover:bg-gray-50 focus-visible:relative focus-visible:ring-3 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent",
  today:
    "[&>button]:underline [&>button]:decoration-current [&>button]:decoration-2 [&>button]:underline-offset-6 [&:not([aria-selected])>button]:decoration-blue-dark",
  range_middle: "bg-mist-light [&>button]:rounded-none [&>button]:hover:bg-mist",
  range_start:
    "rounded-l-control bg-mist-light [&>button]:bg-blue-dark [&>button]:text-white [&>button]:hover:bg-blue-dark",
  range_end:
    "rounded-r-control bg-mist-light [&>button]:bg-blue-dark [&>button]:text-white [&>button]:hover:bg-blue-dark",
};

/* "Mon" over the columns; the header cells keep the full name for screen readers. */
const formatters: Partial<Formatters> = {
  formatWeekdayName: (weekday, options, dateLib) => dateLib?.format(weekday, "EEE") ?? "",
};

/* "Wednesday, 23 December 2026, selected, start of range". */
const labels: Partial<Labels> = {
  labelDayButton: (date, modifiers, options, dateLib) => {
    const name = labelDayButton(date, modifiers, options, dateLib);
    if (modifiers.range_start === true && modifiers.range_end !== true) return `${name}, start of range`;
    if (modifiers.range_end === true && modifiers.range_start !== true) return `${name}, end of range`;
    return name;
  },
};

type ChevronProps = { orientation?: "up" | "down" | "left" | "right" };

function Chevron({ orientation }: ChevronProps) {
  const Arrow = orientation === "left" ? ArrowLeft : ArrowRight;
  return <Arrow aria-hidden className="size-5" />;
}

/* react-day-picker on Tixora tokens. Weeks start on Monday and days are Oslo days, whatever the
   machine's time zone. */
export function Calendar(props: React.ComponentProps<typeof DayPicker>) {
  return (
    <DayPicker
      locale={enGB}
      timeZone={OSLO}
      classNames={classNames}
      formatters={formatters}
      labels={labels}
      components={{ Chevron }}
      {...props}
    />
  );
}
