import type { User } from "@tixora/shared";
import type { Session, SessionApi } from "../types.ts";
import { respond } from "./respond.ts";

const attendee: User = {
  id: "u-ingrid",
  name: "Ingrid Solberg",
  email: "ingrid@example.com",
  role: "attendee",
  loginMethods: ["bankid", "email"],
};

/* In-memory session; resets on reload. Real sign-in arrives in M5. */
let current: Session | null = null;

export const sessionApi: SessionApi = {
  signIn: (method) =>
    respond(() => {
      current = { user: { ...attendee, loginMethods: [method] } };
      return current;
    }),
  requestMagicLink: () => respond(() => undefined),
  signOut: () =>
    respond(() => {
      current = null;
    }),
  getSession: () => respond(() => current),
};
