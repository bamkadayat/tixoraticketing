"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity } from "lucide-react";
import { cn } from "@/lib/utils";
import { Logo } from "./logo";

/* Mockup 12 also shows Organizers, All events and Settings; they have no routes yet (Q-028). */
const links = [{ href: "/owner/operations", label: "Operations", Icon: Activity }];

/* Dark sidebar on wide screens, a dark top bar on small ones. */
export function OwnerSidebar() {
  const pathname = usePathname();
  return (
    <aside className="bg-primary px-4 py-5 text-white md:min-h-screen md:w-64 md:shrink-0">
      <div className="flex items-center gap-3">
        <Logo onDark />
        <span className="text-sm text-sky">Owner</span>
      </div>
      <nav aria-label="Owner" className="mt-6">
        <ul className="flex gap-1 md:flex-col">
          {links.map(({ href, label, Icon }) => {
            const current = pathname === href;
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={current ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-3 rounded-control px-3 py-2.5 text-mist-light hover:bg-leaf",
                    current && "bg-blue-dark font-semibold text-white",
                  )}
                >
                  <Icon className="size-5" aria-hidden="true" />
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}
