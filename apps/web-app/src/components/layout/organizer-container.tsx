import { cn } from "@/lib/utils";

type OrganizerContainerProps = { children: React.ReactNode; className?: string };

/* R-DESIGN-9: navbar and page content share this box, so both are 1132px wide at 1280px and
   shrink together. Width 100% with border-box sizing; no fixed width or height. */
export function OrganizerContainer({ children, className }: OrganizerContainerProps) {
  return <div className={cn("mx-auto box-border w-full max-w-[1180px] px-6", className)}>{children}</div>;
}
