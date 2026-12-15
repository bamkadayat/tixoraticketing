import { Logo } from "./logo";
import { NavLink } from "./nav-link";
import { SessionButton } from "./session-button";

/* Floating white pill bar (R-DESIGN-5). Items wrap on small screens instead of overflowing. */
export function AttendeeNav() {
  return (
    <header className="px-4 pt-4">
      <nav
        aria-label="Main"
        className="mx-auto flex w-full max-w-[1180px] flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-card border border-gray-200 bg-white px-4 py-2.5"
      >
        <Logo />
        {/* On small screens the links take a second row; Sign in stays next to the logo. */}
        <div className="order-last flex w-full flex-wrap items-center gap-1 sm:order-none sm:w-auto">
          <NavLink href="/events">Explore</NavLink>
          <NavLink href="/events?view=calendar">Calendar</NavLink>
          <NavLink href="/tickets">My tickets</NavLink>
        </div>
        <SessionButton />
      </nav>
    </header>
  );
}
