"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { cn } from "@/lib/utils";

type NavLinkProps = { href: string; children: React.ReactNode; exact?: boolean; notWhen?: string };

/* Marks the current section with aria-current and bold text, not color alone (R-A11Y-5). */
/* The link is current on its own path and below it (Explore on an event page), or only on its own
   path with `exact` (My events at /organizer, not on /organizer/check-in). A query in `href`
   (Calendar is /events?view=calendar) must also match, and `notWhen` names a query that makes the
   link not current (Explore is not current on the calendar). */
export function NavLink({ href, children, exact = false, notWhen }: NavLinkProps) {
  const pathname = usePathname();
  const [path = href, query] = href.split("?");
  const onPath = pathname === path || (!exact && pathname.startsWith(`${path}/`));
  if (!query && !notWhen)
    return (
      <NavAnchor href={href} current={onPath}>
        {children}
      </NavAnchor>
    );
  /* Reading the query needs Suspense on prerendered pages; until then the path decides. */
  const fallback = (
    <NavAnchor href={href} current={onPath && !query}>
      {children}
    </NavAnchor>
  );
  return (
    <Suspense fallback={fallback}>
      <QueryNavLink href={href} onPath={onPath} query={query} notWhen={notWhen}>
        {children}
      </QueryNavLink>
    </Suspense>
  );
}

type QueryNavLinkProps = {
  href: string;
  onPath: boolean;
  query: string | undefined;
  notWhen: string | undefined;
  children: React.ReactNode;
};

function QueryNavLink({ href, onPath, query, notWhen, children }: QueryNavLinkProps) {
  const params = useSearchParams();
  const matches = (q: string) => [...new URLSearchParams(q)].every(([k, v]) => params.get(k) === v);
  const current = onPath && (!query || matches(query)) && !(notWhen && matches(notWhen));
  return (
    <NavAnchor href={href} current={current}>
      {children}
    </NavAnchor>
  );
}

type NavAnchorProps = { href: string; current: boolean; children: React.ReactNode };

function NavAnchor({ href, current, children }: NavAnchorProps) {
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
