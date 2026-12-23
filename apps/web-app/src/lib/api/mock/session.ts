import { demoSignInRequestSchema, emailSignInRequestSchema, type Role, type User } from "@tixora/shared";
import { ApiRequestError } from "../error.ts";
import type { Session, SessionApi } from "../types.ts";
import { respond } from "./respond.ts";

const attendee: User = {
  id: "u-ingrid",
  name: "Ingrid Solberg",
  email: "ingrid@example.com",
  role: "attendee",
  loginMethods: ["google", "email"],
};

const demo = (role: Role, name: string): User => ({
  id: `u-demo-${role}`,
  name,
  email: `${role}@example.no`,
  role,
  loginMethods: ["email"],
});

/* The demo accounts behind the sign-in page's demo buttons, demo data only (Q-053). */
const demoUsers: Record<Role, User> = {
  attendee: demo("attendee", "Demo Attendee"),
  organizer: demo("organizer", "Demo Organizer"),
  owner: demo("owner", "Demo Owner"),
};

type Parsed =
  { success: true } | { success: false; error: { issues: { path: PropertyKey[]; message: string }[] } };

/* Rejects input the real API would reject, with the same error (Q-002). */
function check(parsed: Parsed): void {
  if (parsed.success) return;
  const details = parsed.error.issues.map((i) => ({
    path: i.path.map(String).join("."),
    message: i.message,
  }));
  throw new ApiRequestError({ code: "VALIDATION_FAILED", message: "Check the highlighted fields", details });
}

/* In-memory session on the web app's server (session calls run there, B6); resets when it restarts.
   Only without API_URL: local development and tests. */
let current: Session | null = null;

export const sessionApi: SessionApi = {
  signIn: (method) =>
    respond(() => {
      current = { user: { ...attendee, loginMethods: [method] } };
      return current;
    }),
  requestMagicLink: (email, next) =>
    respond(() => {
      check(emailSignInRequestSchema.safeParse({ email, next }));
    }),
  signInDemo: (role) =>
    respond(() => {
      check(demoSignInRequestSchema.safeParse({ role }));
      current = { user: demoUsers[role] };
      return current;
    }),
  signOut: () =>
    respond(() => {
      current = null;
    }),
  getSession: () => respond(() => current),
};
