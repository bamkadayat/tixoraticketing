"use client";

import type { User } from "@tixora/shared";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { api } from "@/lib/api";
import { accountLinks, displayName, initials } from "./account";

type AccountMenuProps = { user: User; onSignedOut: () => void };

const item = "min-h-11 px-3 text-base text-primary";

/* The signed-in user's initials open a menu (Radix: arrow keys, Escape, focus back on the button): who is
   signed in, the pages their role reaches (Q-052) and Sign out. The button's name starts with the initials
   it shows, so speech users can say what they see (WCAG 2.5.3). */
export function AccountMenu({ user, onSignedOut }: AccountMenuProps) {
  const router = useRouter();
  const [leaving, setLeaving] = useState(false);
  const name = displayName(user);
  const short = initials(name);

  async function signOut() {
    setLeaving(true);
    try {
      await api.signOut();
      onSignedOut();
      router.push("/");
    } catch {
      toast.error("We couldn't sign you out. Try again.");
    } finally {
      setLeaving(false);
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`${short}, account menu for ${name}`}
        className="grid size-11 place-items-center rounded-control bg-primary text-base font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        {short}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64 p-2">
        <DropdownMenuLabel className="px-3 py-2">
          <span className="block truncate text-base font-semibold text-primary">{name}</span>
          {name === user.email ? null : (
            <span className="block truncate text-sm font-normal text-muted">{user.email}</span>
          )}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {accountLinks(user.role).map((link) => (
          <DropdownMenuItem key={link.href} asChild className={item}>
            <Link href={link.href}>{link.label}</Link>
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem disabled={leaving} onSelect={() => void signOut()} className={item}>
          {leaving ? "Signing out…" : "Sign out"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
