import { Logo } from "./logo";
import { NavLink } from "./nav-link";
import { cn } from "@/lib/utils";
import { openNavCard } from "./nav-card";
import { NavMenu } from "./nav-menu";
import { OrganizerContainer } from "./organizer-container";

/* Floating pill bar for organizers (mockup 09), inside the same container as the page content.
   On phones the links open from a Menu button. */
export function OrganizerNav() {
  return (
    <header className="pt-4">
      <OrganizerContainer>
        <nav
          aria-label="Organizer"
          className={cn(
            "relative box-border flex w-full flex-wrap items-center justify-between gap-x-4 rounded-card border border-gray-200 bg-white px-4 py-2.5",
            openNavCard,
          )}
        >
          <div className="flex items-center gap-3">
            <Logo />
            <span className="rounded-control border border-mist bg-white px-2 py-1 text-xs font-semibold text-blue-dark">
              Organizer
            </span>
          </div>
          <NavMenu>
            <div className="flex flex-col gap-1 py-2 sm:flex-row sm:items-center sm:py-0">
              <NavLink href="/organizer" exact>
                My events
              </NavLink>
              <NavLink href="/organizer/events/new">Create event</NavLink>
              <NavLink href="/organizer/check-in">Check-in</NavLink>
            </div>
          </NavMenu>
        </nav>
      </OrganizerContainer>
    </header>
  );
}
