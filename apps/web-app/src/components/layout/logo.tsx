import Link from "next/link";
import { useId } from "react";
import { cn } from "@/lib/utils";

type LogoProps = {
  onDark?: boolean;
  /* Below 640 px show only the mark, for bars with little room; the words stay for screen readers. */
  compact?: boolean;
  className?: string;
};

/* Ticket-shaped mark in `action` with a `primary` "T", "Tixora" in Outfit 800 and "TICKETING" below
   (R-DESIGN-7, Q-024). The notches are cut with an SVG mask, so they work on any background. The mark is
   hidden from screen readers and the words name the link, so its name is its visible text (WCAG 2.5.3). */
export function Logo({ onDark = false, compact = false, className }: LogoProps) {
  const maskId = useId();
  return (
    <Link href="/" className={cn("inline-flex items-center gap-2.5 rounded-control", className)}>
      <svg viewBox="0 0 32 24" className="h-6 w-8 shrink-0" aria-hidden="true">
        <mask id={maskId}>
          <rect width="32" height="24" rx="4" fill="white" />
          <circle cx="0" cy="12" r="4" fill="black" />
          <circle cx="32" cy="12" r="4" fill="black" />
        </mask>
        <rect width="32" height="24" rx="4" className="fill-action" mask={`url(#${maskId})`} />
        <text
          x="16"
          y="17.5"
          textAnchor="middle"
          className="fill-primary font-heading text-[15px] font-extrabold"
        >
          T
        </text>
      </svg>
      <span className={cn("flex flex-col leading-none", compact && "max-sm:sr-only")}>
        <span className={cn("font-heading text-xl font-extrabold", onDark ? "text-white" : "text-primary")}>
          Tixora
        </span>{" "}
        <span
          className={cn(
            "mt-1 text-[10px] font-medium tracking-[0.3em] uppercase",
            onDark ? "text-mist" : "text-muted",
          )}
        >
          Ticketing
        </span>
      </span>
    </Link>
  );
}
