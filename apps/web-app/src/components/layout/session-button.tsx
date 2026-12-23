"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { api, type Session } from "@/lib/api";
import { SignInLink } from "./sign-in-link";

/* Most visitors are signed out, so the menu's code loads only once there is a session (R-PERF-4). */
const AccountMenu = dynamic(() => import("./account-menu").then((m) => m.AccountMenu), {
  loading: () => <span aria-hidden="true" className="block size-11 rounded-control bg-primary" />,
});

/* The last session this tab saw, so a navbar that mounts again (another layout) starts from it instead
   of flashing "Sign in". Set only in the browser, after a page has loaded. */
let lastSeen: Session | null = null;

/* "Sign in" until a session is known, then the account menu. The session is read in the browser, after
   the page has loaded, so no cached page ever carries someone's navbar. It is read again on every page
   change, so signing in or out elsewhere shows up on the next page. */
export function SessionButton() {
  const pathname = usePathname();
  const [session, setSession] = useState<Session | null>(() => lastSeen);

  useEffect(() => {
    let active = true;
    api.getSession().then(
      (found) => {
        lastSeen = found;
        if (active) setSession(found);
      },
      () => undefined,
    );
    return () => {
      active = false;
    };
  }, [pathname]);

  if (session === null) return <SignInLink />;
  return (
    <AccountMenu
      user={session.user}
      onSignedOut={() => {
        lastSeen = null;
        setSession(null);
      }}
    />
  );
}
