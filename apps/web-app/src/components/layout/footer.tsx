import Link from "next/link";
import { Logo } from "./logo";

/* Only routes that exist; mockup 01's support links and newsletter arrive with their features. */
const columns = [
  {
    title: "Explore",
    links: [
      { href: "/events", label: "All events" },
      { href: "/events?view=calendar", label: "Calendar" },
    ],
  },
  {
    title: "Organizers",
    links: [
      { href: "/organizer/events/new", label: "Create an event" },
      { href: "/organizer", label: "Dashboard" },
      { href: "/organizer/check-in", label: "Check-in app" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-24 bg-primary text-white">
      <div className="mx-auto grid max-w-[1180px] gap-10 px-6 py-12 md:grid-cols-[2fr_1fr_1fr]">
        <div>
          <Logo onDark />
          <p className="mt-4 max-w-sm text-mist">
            Discover. Book. Experience. Fair ticketing for small venues and big nights.
          </p>
        </div>
        {columns.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <h2 className="font-heading text-sm font-bold">{column.title}</h2>
            <ul className="mt-3 space-y-2">
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="rounded-control text-mist-light hover:underline">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="mx-auto flex max-w-[1180px] flex-wrap justify-between gap-2 px-6 pb-8 text-sm text-mist">
        <p>© 2026 Tixora Ticketing · portfolio demo</p>
        <p>Payments in test mode. No real tickets are sold.</p>
      </div>
    </footer>
  );
}
