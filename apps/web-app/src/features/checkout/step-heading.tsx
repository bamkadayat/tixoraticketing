"use client";

import { useEffect, useRef } from "react";
import { CircleCheck } from "lucide-react";
import { AccentHeading } from "@/components/common/accent-heading";

type StepHeadingProps = { title: string; confirmed?: boolean };

/* The centred h1 of each step (Q-042), its last word as the accent. When the title changes (a new step,
   or the order settling on the confirmation) focus moves to it, so screen readers hear it; on first load
   focus stays at the top of the page. AccentHeading takes no ref or tabIndex, so both are set on the h1
   it renders. A confirmed order gets the check mark above it (mockup 07). */
export function StepHeading({ title, confirmed = false }: StepHeadingProps) {
  const box = useRef<HTMLDivElement>(null);
  const shown = useRef(title);
  useEffect(() => {
    if (shown.current === title) return;
    shown.current = title;
    const heading = box.current?.querySelector("h1");
    if (heading === null || heading === undefined) return;
    heading.tabIndex = -1;
    heading.focus();
  }, [title]);

  const words = title.split(" ");
  return (
    <div ref={box} className="flex flex-col items-center gap-4">
      {confirmed ? <CircleCheck className="size-16 text-blue-dark" aria-hidden="true" /> : null}
      <AccentHeading
        as="h1"
        light={words.slice(0, -1).join(" ")}
        accent={words.at(-1) ?? ""}
        className="text-center text-3xl focus:outline-none md:text-4xl"
      />
    </div>
  );
}
