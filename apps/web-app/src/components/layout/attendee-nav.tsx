import { Logo } from "./logo";
import { NavLink } from "./nav-link";
import { cn } from "@/lib/utils";
import { openNavCard } from "./nav-card";
import { NavMenu } from "./nav-menu";
import { SessionButton } from "./session-button";

/* Floating white pill bar (R-DESIGN-5). On phones the links and Sign in open from a Menu button. */
export function AttendeeNav() {
  return (
    <header className="px-4 pt-4">
      <nav
        aria-label="Main"
        className={cn(
          "relative mx-auto flex w-full max-w-[1180px] flex-wrap items-center justify-between gap-x-4 rounded-card border border-gray-200 bg-white px-4 py-2.5",
          openNavCard,
        )}
      >
        <Logo />
        <NavMenu className="sm:flex-1">
          <div className="flex flex-col gap-1 py-2 sm:flex-row sm:items-center sm:py-0">
            <div className="flex flex-col gap-1 sm:mx-auto sm:flex-row">
              <NavLink href="/events">Explore</NavLink>
              <NavLink href="/events?view=calendar">Calendar</NavLink>
              <NavLink href="/tickets">My tickets</NavLink>
            </div>
            <div className="flex border-t border-gray-200 pt-3 sm:border-0 sm:pt-0">
              <SessionButton />
            </div>
          </div>
        </NavMenu>
      </nav>
    </header>
  );
}
