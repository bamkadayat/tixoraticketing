import Link from "next/link";

const tags = [
  { label: "Jazz nights", href: "/events?q=jazz" },
  { label: "Stand-up Saturdays", href: "/events?q=stand-up" },
  { label: "Free this weekend", href: "/events?maxPrice=0" },
  { label: "Tech meetups", href: "/events?q=tech" },
];

export function QuickSearch() {
  return (
    <nav aria-label="Quick searches">
      <ul className="flex flex-wrap justify-center gap-2">
        {tags.map((tag) => (
          <li key={tag.href}>
            <Link
              href={tag.href}
              className="inline-flex min-h-10 items-center rounded-control border border-amber px-3 text-sm text-white outline-none hover:bg-amber hover:text-primary focus-visible:ring-3 focus-visible:ring-amber"
            >
              {tag.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
