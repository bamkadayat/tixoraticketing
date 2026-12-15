import { cn } from "@/lib/utils";

type PerforationProps = { holes?: number; className?: string; holeClassName?: string };

/* A row of punched circles along a card edge, made from plain round elements (R-DESIGN-6).
   Place it inside a `relative` card; holes take the page color (white by default). */
export function Perforation({ holes = 22, className, holeClassName }: PerforationProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-x-0 -bottom-1.5 flex justify-between px-1",
        className,
      )}
    >
      {Array.from({ length: holes }, (_, i) => (
        <span key={i} className={cn("size-3 shrink-0 rounded-full bg-white", holeClassName)} />
      ))}
    </div>
  );
}
