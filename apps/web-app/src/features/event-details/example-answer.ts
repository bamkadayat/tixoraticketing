import type { Venue } from "@tixora/shared";

export const EXAMPLE_QUESTION = "Is it step-free, and is there an accessible toilet?";

/* The Ask demo's answer is built from the venue's real access data, so the example is never wrong about
   this event (no invented facts). The assistant itself arrives in M7. */
export function exampleAnswer({ name, accessibility: a }: Venue): string {
  const answer =
    a.stepFree && a.accessibleToilet
      ? `Yes. ${name} has step-free access and an accessible toilet.`
      : a.stepFree
        ? `${name} has step-free access, but no accessible toilet.`
        : a.accessibleToilet
          ? `${name} has an accessible toilet, but no step-free access.`
          : `No. ${name} has no step-free access and no accessible toilet.`;
  return a.notes === undefined ? answer : `${answer} ${a.notes}`;
}
