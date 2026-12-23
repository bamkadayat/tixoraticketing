import type { Role } from "../generated/enums.ts";

/* Q-053: the fixed demo accounts behind the sign-in page's demo buttons. Demo data only, on example.no. */
const emailVerifiedAt = new Date("2026-12-23T00:00:00Z");

const demoUser = (role: Role, name: string) => ({
  id: `user-demo-${role}`,
  email: `${role}@example.no`,
  name,
  role,
  emailVerifiedAt,
});

export const demoUsers = [
  demoUser("attendee", "Demo Attendee"),
  demoUser("organizer", "Demo Organizer"),
  demoUser("owner", "Demo Owner"),
];

/* The demo organizer runs Nordlys Events, so its dashboard has events. */
export const demoOrganizerLink = { organizerId: "org-nordlys", userId: "user-demo-organizer" };
