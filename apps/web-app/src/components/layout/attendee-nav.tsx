import { Logo } from "./logo";
import { NavLink } from "./nav-link";
import { NavMenu } from "./nav-menu";
import { SessionButton } from "./session-button";

/* Floating white pill bar (R-DESIGN-5). On phones the links and Sign in open in a full-width sheet. */
export function AttendeeNav() {
  return (
    <header className="px-4 pt-4">
      <nav
        aria-label="Main"
        className="mx-auto flex w-full max-w-[1180px] flex-wrap items-center justify-between gap-x-4 rounded-card bg-white px-4 py-2.5"
      >
        <Logo />
        <NavMenu className="sm:flex-1">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center">
            <div className="flex flex-col gap-1 sm:mx-auto sm:flex-row">
              <NavLink href="/events" notWhen="view=calendar">
                Explore
              </NavLink>
              <NavLink href="/events?view=calendar">Calendar</NavLink>
              <NavLink href="/tickets">My tickets</NavLink>
            </div>
            <div className="flex border-t border-gray-200 px-3 pt-3 sm:border-0 sm:px-0 sm:pt-0">
              <SessionButton />
            </div>
          </div>
        </NavMenu>
      </nav>
    </header>
  );
}
