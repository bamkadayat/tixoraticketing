import Link from "next/link";
import { ListFilter } from "lucide-react";
import type { EventFilters } from "@tixora/shared";
import { SheetTitle } from "@/components/ui/sheet";
import { exploreHref, withoutFilterFields } from "@/features/explore/explore-url";

type FiltersHeaderProps = { filters: EventFilters; inSheet?: boolean };

/* Mockup 02: "Filters" and "Clear all". Clear all is a link, so it works without JavaScript; it keeps
   the search, sort and view. In the sheet the heading is the dialog's title. */
export function FiltersHeader({ filters, inSheet = false }: FiltersHeaderProps) {
  const Heading = inSheet ? SheetTitle : "h2";
  return (
    <div className="mb-6 flex items-center justify-between gap-4">
      <Heading className="flex items-center gap-2 font-heading text-xl font-bold text-primary">
        <ListFilter aria-hidden className="size-5 text-blue-dark" />
        Filters
      </Heading>
      <Link
        href={exploreHref(withoutFilterFields(filters))}
        className="rounded-control font-semibold text-blue-dark underline-offset-4 hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
      >
        Clear all
      </Link>
    </div>
  );
}
