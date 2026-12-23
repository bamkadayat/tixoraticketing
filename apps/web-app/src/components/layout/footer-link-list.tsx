import Link from "next/link";
import { cn } from "@/lib/utils";
import { footerFocus, type FooterColumn } from "./footer-links";

type FooterLinkListProps = {
  links: FooterColumn["links"];
  className?: string;
};

export function FooterLinkList({ links, className }: FooterLinkListProps) {
  return (
    <ul className={cn("space-y-3", className)}>
      {links.map((link) => (
        <li key={link.href}>
          <Link
            href={link.href}
            className={cn("rounded-control text-mist-light hover:text-white hover:underline", footerFocus)}
          >
            {link.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}
