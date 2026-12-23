"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { cn } from "@/lib/utils";

/* "pill": blue-dark text on a hover tint (organizer). "bar": an `action` bar under the current link and
   a gray-200 one on hover (attendee). */
type NavLinkVariant = "pill" | "bar";

type NavLinkProps = {
  href: string;
  children: React.ReactNode;
  exact?: boolean;
  notWhen?: string;
  variant?: NavLinkVariant;
};

/* Marks the current section with aria-current and bold text, not color alone (R-A11Y-5). */
/* The link is current on its own path and below it (Explore on an event page), or only on its own
   path with `exact` (My events at /organizer, not on /organizer/check-in). A query in `href`
   (Calendar is /events?view=calendar) must also match, and `notWhen` names a query that makes the
   link not current (Explore is not current on the calendar). */
export function NavLink({ href, children, exact = false, notWhen, variant = "pill" }: NavLinkProps) {
  const pathname = usePathname();
  const [path = href, query] = href.split("?");
  const onPath = pathname === path || (!exact && pathname.startsWith(`${path}/`));
  if (!query && !notWhen)
    return (
      <NavAnchor href={href} current={onPath} variant={variant}>
        {children}
      </NavAnchor>
    );
  /* Reading the query needs Suspense on prerendered pages; until then the path decides. */
  const fallback = (
    <NavAnchor href={href} current={onPath && !query} variant={variant}>
      {children}
    </NavAnchor>
  );
  return (
    <Suspense fallback={fallback}>
      <QueryNavLink href={href} onPath={onPath} query={query} notWhen={notWhen} variant={variant}>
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
  variant: NavLinkVariant;
  children: React.ReactNode;
};

function QueryNavLink({ href, onPath, query, notWhen, variant, children }: QueryNavLinkProps) {
  const params = useSearchParams();
  const matches = (q: string) => [...new URLSearchParams(q)].every(([k, v]) => params.get(k) === v);
  const current = onPath && (!query || matches(query)) && !(notWhen && matches(notWhen));
  return (
    <NavAnchor href={href} current={current} variant={variant}>
      {children}
    </NavAnchor>
  );
}

const styles = {
  pill: {
    base: "py-3 transition-colors duration-200 hover:bg-gray-50 motion-reduce:transition-none sm:py-2",
    current: "font-semibold text-blue-dark",
    other: "font-medium",
  },
  /* In the bar the link fills the bar's height, so the 4 px bar sits on the bar's bottom edge. In the
     phone sheet the link is only as wide as its text. The focus outline sits inside, so the page's top
     edge does not clip it. */
  bar: {
    base: "relative flex items-center self-start py-3 after:absolute after:inset-x-0 after:bottom-0 after:h-1 after:rounded-checkbox -outline-offset-2 sm:self-auto sm:py-0",
    current: "font-semibold after:bg-action",
    other: "font-normal hover:after:bg-gray-200",
  },
};

type NavAnchorProps = {
  href: string;
  current: boolean;
  variant: NavLinkVariant;
  children: React.ReactNode;
};

function NavAnchor({ href, current, variant, children }: NavAnchorProps) {
  const style = styles[variant];
  return (
    <Link
      href={href}
      aria-current={current ? "page" : undefined}
      className={cn(
        "rounded-control px-3 text-base text-primary",
        style.base,
        current ? style.current : style.other,
      )}
    >
      {children}
    </Link>
  );
}
