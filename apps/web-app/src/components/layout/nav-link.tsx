"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

type NavLinkProps = { href: string; children: React.ReactNode };

/* Marks the current section with aria-current and bold text, not color alone (R-A11Y-5). */
/* The link is current on its own path and below it, e.g. Explore on an event page. */
export function NavLink({ href, children }: NavLinkProps) {
  const pathname = usePathname();
  const current = pathname === href || pathname.startsWith(`${href}/`);
  return (
    <Link
      href={href}
      aria-current={current ? "page" : undefined}
      className={cn(
        "rounded-control px-3 py-2 text-sm text-primary hover:bg-gray-50",
        current ? "font-semibold text-blue-dark" : "font-medium",
      )}
    >
      {children}
    </Link>
  );
}
