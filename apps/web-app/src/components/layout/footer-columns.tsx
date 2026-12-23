import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { FooterLinkList } from "./footer-link-list";
import { footerColumns, footerFocus } from "./footer-links";

/* Wide screens show the columns open; small screens fold each into a native <details>, which opens with
   Enter or Space and works without JavaScript. Only one of the two is displayed at a time. */
export function FooterColumns() {
  return (
    <div className="max-md:border-t max-md:border-mist/20 md:flex md:gap-12">
      {footerColumns.map((column) => (
        <nav key={column.title} aria-label={column.title} className="max-md:border-b max-md:border-mist/20">
          <h2 className="font-heading text-lg font-bold max-md:hidden">{column.title}</h2>
          <FooterLinkList links={column.links} className="mt-5 max-md:hidden" />
          <details className="group md:hidden">
            <summary
              className={cn(
                "flex cursor-pointer list-none items-center justify-between rounded-control py-4 font-heading text-lg font-bold [&::-webkit-details-marker]:hidden",
                footerFocus,
              )}
            >
              {column.title}
              <ChevronDown
                aria-hidden="true"
                className="size-5 group-open:rotate-180 motion-safe:transition-transform"
              />
            </summary>
            <FooterLinkList links={column.links} className="pb-5" />
          </details>
        </nav>
      ))}
    </div>
  );
}
