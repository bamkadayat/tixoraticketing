import type { Venue } from "@tixora/shared";

type AccessItem = { has: boolean; text: string };

/* The venue's four access features in mockup 04's order. The text says yes or no in words, so the
   ✓ / ✗ icon is never the only signal (R-A11Y-5). */
export function accessItems({ accessibility: a }: Venue): AccessItem[] {
  const rows: [boolean, string, string][] = [
    [a.stepFree, "Step-free access", "No step-free access"],
    [a.accessibleToilet, "Accessible toilet", "No accessible toilet"],
    [a.quietZone, "Quiet zone", "No quiet zone"],
    [a.hearingLoop, "Hearing loop", "No hearing loop"],
  ];
  return rows.map(([has, yes, no]) => ({ has, text: has ? yes : no }));
}
