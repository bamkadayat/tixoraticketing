import { Logo } from "./logo";
import { NavLink } from "./nav-link";
import { OrganizerContainer } from "./organizer-container";

/* Floating pill bar for organizers (mockup 09), inside the same container as the page content. */
export function OrganizerNav() {
  return (
    <header className="pt-4">
      <OrganizerContainer>
        <nav
          aria-label="Organizer"
          className="box-border flex w-full flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-card border border-gray-200 bg-white px-4 py-2.5"
        >
          <div className="flex items-center gap-3">
            <Logo />
            <span className="rounded-control border border-mist bg-white px-2 py-1 text-xs font-semibold text-blue-dark">
              Organizer
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-1">
            <NavLink href="/organizer" exact>
              My events
            </NavLink>
            <NavLink href="/organizer/events/new">Create event</NavLink>
            <NavLink href="/organizer/check-in">Check-in</NavLink>
          </div>
        </nav>
      </OrganizerContainer>
    </header>
  );
}
