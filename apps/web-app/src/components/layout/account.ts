import { emailSignInRequestSchema, type Role, type User } from "@tixora/shared";

type AccountLink = { href: string; label: string };

/* Roles are cumulative (Q-052): an organizer also has My tickets, the owner everything. */
const links: Record<Role, AccountLink[]> = {
  attendee: [{ href: "/tickets", label: "My tickets" }],
  organizer: [
    { href: "/tickets", label: "My tickets" },
    { href: "/organizer", label: "Organizer dashboard" },
  ],
  owner: [
    { href: "/tickets", label: "My tickets" },
    { href: "/organizer", label: "Organizer dashboard" },
    { href: "/owner/operations", label: "Operations" },
  ],
};

export function accountLinks(role: Role): AccountLink[] {
  return links[role];
}

/* The API sends an empty name until the user has one (#321), so the email stands in. */
export function displayName(user: User): string {
  return user.name.trim() || user.email;
}

export function initials(name: string): string {
  return name
    .split(" ")
    .map((part) => part[0] ?? "")
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

/* "Sign in" brings the user back to the page they were on. The sign-in page keeps its own `next`, and a
   path the sign-in page would reject (B6-AC4, e.g. "//evil.example") is left out. */
export function signInHref(pathname: string, search: string): string {
  if (pathname === "/sign-in") return search === "" ? "/sign-in" : `/sign-in?${search}`;
  const next = search === "" ? pathname : `${pathname}?${search}`;
  if (!emailSignInRequestSchema.shape.next.safeParse(next).success) return "/sign-in";
  return `/sign-in?${new URLSearchParams({ next }).toString()}`;
}
