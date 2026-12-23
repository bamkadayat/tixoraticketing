"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api, type Session } from "@/lib/api";

const initials = (name: string) =>
  name
    .split(" ")
    .map((part) => part[0] ?? "")
    .join("")
    .slice(0, 2)
    .toUpperCase();

/* "Sign in" until the session is known; then the attendee's initials, linking to My tickets. Both are
   44 px tall, solid primary with white text. */
export function SessionButton() {
  const [session, setSession] = useState<Session | null>(null);

  useEffect(() => {
    let active = true;
    api.getSession().then(
      (found) => {
        if (active) setSession(found);
      },
      () => undefined,
    );
    return () => {
      active = false;
    };
  }, []);

  if (session === null) {
    return (
      <Link
        href="/sign-in"
        className="inline-flex h-11 items-center rounded-control bg-primary px-5 text-base font-semibold text-white"
      >
        Sign in
      </Link>
    );
  }
  return (
    <Link
      href="/tickets"
      aria-label={`${session.user.name}, my tickets`}
      className="grid size-11 place-items-center rounded-control bg-primary text-base font-semibold text-white"
    >
      {initials(session.user.name)}
    </Link>
  );
}
