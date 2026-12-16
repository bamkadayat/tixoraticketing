import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

const steps = ["Tickets", "Review and pay", "Confirmation"];

/* Where the buyer is in checkout (Q-043, mockup 06b): done steps show a check and say "done", the
   current one has aria-current. Below 768 px it is "Step N of 3: name", so it fits at 360 px. */
export function CheckoutSteps({ current }: { current: 1 | 2 }) {
  return (
    <nav aria-label="Checkout steps">
      <p className="text-sm font-semibold text-muted md:hidden">
        Step {current} of {steps.length}: <span className="text-primary">{steps[current - 1]}</span>
      </p>
      <ol className="flex items-center gap-3 max-md:hidden">
        {steps.map((label, i) => {
          const n = i + 1;
          const done = n < current;
          const now = n === current;
          return (
            <li key={label} aria-current={now ? "step" : undefined} className="flex items-center gap-3">
              {i === 0 ? null : (
                <span
                  aria-hidden="true"
                  className={cn("h-0.5 w-14", n <= current ? "bg-blue-dark" : "bg-gray-200")}
                />
              )}
              <span
                aria-hidden="true"
                className={cn(
                  "grid size-7 shrink-0 place-items-center rounded-full text-sm font-bold",
                  done && "bg-blue-dark text-white",
                  now && "bg-primary text-white",
                  !done && !now && "border-2 border-gray-400 text-muted",
                )}
              >
                {done ? <Check className="size-4" /> : n}
              </span>
              <span className={cn("text-sm", now ? "font-bold" : "font-semibold text-muted")}>
                {label}
                {done ? <span className="sr-only"> (done)</span> : null}
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
