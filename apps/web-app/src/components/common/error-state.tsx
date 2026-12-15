import { Button } from "@/components/ui/button";

type ErrorStateProps = { title?: string; description?: string; onRetry?: () => void };

/* Announced when it appears (role="alert"), with a word, not color alone (R-A11Y-5, R-A11Y-9). */
export function ErrorState({
  title = "Something went wrong",
  description = "We could not load this. Check your connection and try again.",
  onRetry,
}: ErrorStateProps) {
  return (
    <div role="alert" className="rounded-card border border-danger bg-danger-soft px-6 py-10 text-center">
      <h2 className="font-heading text-xl font-bold text-danger">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-primary">{description}</p>
      {onRetry === undefined ? null : (
        <Button variant="outline" size="lg" className="mt-6" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}
