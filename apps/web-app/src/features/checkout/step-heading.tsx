"use client";

import { useEffect, useRef } from "react";
import { AccentHeading } from "@/components/common/accent-heading";
import type { CheckoutStep } from "@/features/checkout/load-checkout";
import { stepTitles } from "@/features/checkout/steps";

/* The centred h1 of each step (Q-042), its last word as the accent. After a step change focus moves to
   it, so screen readers hear the new step; on first load focus stays at the top of the page.
   AccentHeading takes no ref or tabIndex, so both are set on the h1 it renders. */
export function StepHeading({ step }: { step: CheckoutStep }) {
  const box = useRef<HTMLDivElement>(null);
  const shown = useRef(step);
  useEffect(() => {
    if (shown.current === step) return;
    shown.current = step;
    const heading = box.current?.querySelector("h1");
    if (heading === null || heading === undefined) return;
    heading.tabIndex = -1;
    heading.focus();
  }, [step]);

  const words = stepTitles[step].split(" ");
  return (
    <div ref={box}>
      <AccentHeading
        as="h1"
        light={words.slice(0, -1).join(" ")}
        accent={words.at(-1) ?? ""}
        className="text-center text-3xl focus:outline-none md:text-4xl"
      />
    </div>
  );
}
