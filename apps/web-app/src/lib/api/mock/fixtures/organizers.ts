import type { Organizer } from "@tixora/shared";

/* Every organizerId in the event fixtures. Nordlys is the signed-in organizer in the mock and verified
   (mockup 09); Fjord Live is not, so both badge states show (Q-035). */
export const organizers: Organizer[] = [
  { id: "org-nordlys", name: "Nordlys Events", verified: true },
  { id: "org-fjord", name: "Fjord Live", verified: false },
];
