import type { Role } from "@tixora/shared";

type Param = string | string[] | undefined;

/* Any base works: it only tells same-site paths apart from URLs that leave the site. */
const BASE = "https://tixora.invalid";

/* F10-AC4: only a relative path on this site, so `?next=` can't be used for an open redirect.
   "//evil.example" and "/\evil.example" resolve to another origin and are rejected. */
export function safeNext(value: Param): string | null {
  if (typeof value !== "string" || !value.startsWith("/")) return null;
  try {
    const url = new URL(value, BASE);
    return url.origin === BASE ? `${url.pathname}${url.search}${url.hash}` : null;
  } catch {
    return null;
  }
}

const homes: Record<Role, string> = {
  attendee: "/tickets",
  organizer: "/organizer",
  owner: "/owner/operations",
};

export function homeFor(role: Role): string {
  return homes[role];
}

const errors = {
  cancelled: {
    title: "Sign-in was cancelled",
    description: "You stopped before signing in finished. Choose a way to sign in below.",
  },
  expired: {
    title: "This link has expired",
    description: "Sign-in links work once and only for a short time. Enter your email to get a new one.",
  },
  unavailable: {
    title: "Sign-in isn't available right now",
    description: "Something went wrong on our side. Try again in a few minutes.",
  },
};

export type SignInError = (typeof errors)[keyof typeof errors];

/* F10-AC3: `?error=cancelled|expired|unavailable`; anything else shows nothing. */
export function signInError(value: Param): SignInError | null {
  return value === "cancelled" || value === "expired" || value === "unavailable" ? errors[value] : null;
}
