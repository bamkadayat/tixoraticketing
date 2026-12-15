import Link from "next/link";

const areas = [
  { href: "/", label: "Attendee" },
  { href: "/organizer", label: "Organizer" },
  { href: "/owner/operations", label: "Owner" },
];

/* Development only: jump between the three role areas until sign-in exists (M5). */
export function RoleSwitcher() {
  if (process.env.NODE_ENV !== "development") return null;
  return (
    <nav
      aria-label="Role switcher (development only)"
      className="fixed right-3 bottom-3 z-50 flex gap-1 rounded-control border border-gray-200 bg-white p-1 text-xs"
    >
      {areas.map((area) => (
        <Link
          key={area.href}
          href={area.href}
          className="rounded-control px-2 py-1 font-medium hover:bg-gray-50"
        >
          {area.label}
        </Link>
      ))}
    </nav>
  );
}
