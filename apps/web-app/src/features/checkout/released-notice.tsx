import { Button } from "@/components/ui/button";

type ReleasedNoticeProps = { pending: boolean; onRetry: (() => void) | null };

/* Under the step 1 heading after a hold ran out (F4-AC4). Retry holds the same cart again through the
   normal Continue; without a cart (an expired hold found on load) the buyer chooses again. */
export function ReleasedNotice({ pending, onRetry }: ReleasedNoticeProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-card bg-danger-soft px-4 py-3 text-danger lg:col-span-2">
      <div>
        <p className="font-bold">Your tickets were released</p>
        {onRetry === null ? <p>Choose your tickets again.</p> : null}
      </div>
      {onRetry === null ? null : (
        <Button
          variant="outline"
          size="lg"
          aria-disabled={pending}
          onClick={pending ? undefined : onRetry}
          className="px-4 font-bold"
        >
          Retry
        </Button>
      )}
    </div>
  );
}
