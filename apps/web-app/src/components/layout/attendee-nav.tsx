import { Logo } from "./logo";
import { NavLink } from "./nav-link";
import { NavMenu } from "./nav-menu";
import { SessionButton } from "./session-button";

/* Full-width white bar with a gray-200 bottom border; its content lines up with the page container
   (1180 px, 24 px sides). Logo left, links centred with an `action` bar under the current one, Sign in
   right. On phones the links and Sign in open in a full-width sheet. */
export function AttendeeNav() {
  return (
    <header className="border-b border-gray-200 bg-white">
      <nav
        aria-label="Main"
        className="mx-auto flex h-18 w-full max-w-[1180px] items-center justify-between gap-x-4 px-6"
      >
        <Logo />
        <NavMenu className="sm:flex-1 sm:self-stretch">
          <div className="flex flex-col gap-1 sm:h-full sm:flex-row sm:items-center">
            <div className="flex flex-col gap-1 sm:mx-auto sm:h-full sm:flex-row sm:gap-4">
              <NavLink href="/events" notWhen="view=calendar" variant="bar">
                Explore
              </NavLink>
              <NavLink href="/events?view=calendar" variant="bar">
                Calendar
              </NavLink>
              <NavLink href="/tickets" variant="bar">
                My tickets
              </NavLink>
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
