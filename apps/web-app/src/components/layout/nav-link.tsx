"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

type NavLinkProps = { href: string; children: React.ReactNode; exact?: boolean };

/* Marks the current section with aria-current and bold text, not color alone (R-A11Y-5). */
/* The link is current on its own path and below it (Explore on an event page), or only on its own
   path with `exact` (My events at /organizer, not on /organizer/check-in). */
export function NavLink({ href, children, exact = false }: NavLinkProps) {
  const pathname = usePathname();
  const current = pathname === href || (!exact && pathname.startsWith(`${href}/`));
  return (
    <Link
      href={href}
      aria-current={current ? "page" : undefined}
      className={cn(
        "rounded-control px-3 py-3 text-base text-primary transition-colors duration-200 hover:bg-gray-50 motion-reduce:transition-none sm:py-2",
        current ? "font-semibold text-blue-dark" : "font-medium",
      )}
    >
      {children}
    </Link>
  );
}
