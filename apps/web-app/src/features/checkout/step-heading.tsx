"use client";

import { useEffect, useRef } from "react";
import { CircleCheck } from "lucide-react";
import { AccentHeading } from "@/components/common/accent-heading";
import { cn } from "@/lib/utils";

type StepHeadingProps = { title: string; confirmed?: boolean; centred?: boolean };

/* The title shown last, across mounts: step 2 renders its heading inside its own grid (#184), so a step
   change can mount a new heading. Null after a full page load. */
let lastTitle: string | null = null;

/* The h1 of each step (Q-042), its last word as the accent: left on steps 1 and 2 (mockup 06b), centred
   on the confirmation. When the title differs from the one shown last (a new step, or the order
   settling on the confirmation) focus moves to it, so screen readers hear it; on first load focus stays
   at the top of the page. AccentHeading takes no ref or tabIndex, so both are set on the h1 it renders.
   A confirmed order gets the check mark above it (mockup 07). */
export function StepHeading({ title, confirmed = false, centred = false }: StepHeadingProps) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const previous = lastTitle;
    lastTitle = title;
    if (previous === null || previous === title) return;
    const heading = box.current?.querySelector("h1");
    if (heading === null || heading === undefined) return;
    heading.tabIndex = -1;
    heading.focus();
  }, [title]);

  const words = title.split(" ");
  return (
    <div ref={box} className={cn("flex flex-col gap-4", centred && "items-center")}>
      {confirmed ? <CircleCheck className="size-16 text-blue-dark" aria-hidden="true" /> : null}
      <AccentHeading
        as="h1"
        light={words.slice(0, -1).join(" ")}
        accent={words.at(-1) ?? ""}
        className={cn("text-3xl focus:outline-none md:text-4xl", centred && "text-center")}
      />
    </div>
  );
}
