import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

type PassNavProps = { index: number; count: number; onChange: (index: number) => void };

const navButton = "h-11 gap-1 rounded-control px-3 text-base font-semibold";

/* Previous and next wrap around, so neither is ever disabled and keyboard focus stays put. The count is
   a polite live region, so a screen reader hears which ticket is showing after each step. */
export function PassNav({ index, count, onChange }: PassNavProps) {
  if (count < 2) return null;
  const step = (by: number) => {
    onChange((index + by + count) % count);
  };
  return (
    <div className="flex items-center justify-between gap-2">
      <Button
        variant="outline"
        aria-label="Previous ticket"
        onClick={() => {
          step(-1);
        }}
        className={navButton}
      >
        <ChevronLeft className="size-5" aria-hidden="true" />
        Previous
      </Button>
      <p aria-live="polite" className="text-center font-semibold">
        Ticket {index + 1} of {count}
      </p>
      <Button
        variant="outline"
        aria-label="Next ticket"
        onClick={() => {
          step(1);
        }}
        className={navButton}
      >
        Next
        <ChevronRight className="size-5" aria-hidden="true" />
      </Button>
    </div>
  );
}
