import Link from "next/link";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

type StepStatus = "done" | "current" | "upcoming";
type Step = { label: string; status: StepStatus; href?: string };

const statusText: Record<StepStatus, string> = {
  done: "Done",
  current: "In progress",
  upcoming: "Not started",
};

/* The event editor's step sidebar (F7-AC2). Every step says its status in words; steps with an href
   are links, the current step is marked with aria-current. */
export function StepList({ steps, label = "Steps" }: { steps: Step[]; label?: string }) {
  return (
    <nav aria-label={label}>
      <ol className="space-y-1">
        {steps.map((step, i) => {
          const current = step.status === "current";
          const body = (
            <>
              <span
                aria-hidden="true"
                className={cn(
                  "grid size-8 shrink-0 place-items-center rounded-full border text-sm font-bold",
                  step.status === "done" && "border-success bg-success text-white",
                  current && "border-primary bg-primary text-white",
                  step.status === "upcoming" && "border-gray-400 bg-white text-muted",
                )}
              >
                {step.status === "done" ? <Check className="size-4" /> : i + 1}
              </span>
              <span className="flex flex-col">
                <span className={cn("text-sm", current ? "font-bold" : "font-semibold")}>{step.label}</span>
                <span className="text-xs text-muted">{statusText[step.status]}</span>
              </span>
            </>
          );
          const row = "flex items-center gap-3 rounded-control px-2 py-2";
          return (
            <li key={step.label}>
              {step.href === undefined ? (
                <div
                  className={cn(row, current && "bg-mist-light")}
                  aria-current={current ? "step" : undefined}
                >
                  {body}
                </div>
              ) : (
                <Link
                  href={step.href}
                  className={cn(row, "hover:bg-gray-50", current && "bg-mist-light")}
                  aria-current={current ? "step" : undefined}
                >
                  {body}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
