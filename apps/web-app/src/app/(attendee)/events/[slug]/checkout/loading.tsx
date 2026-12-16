import { Skeleton } from "@/components/ui/skeleton";
import { OverlayFrame } from "@/features/checkout/overlay-frame";

export default function Loading() {
  return (
    <OverlayFrame>
      <div role="status" aria-live="polite">
        <span className="sr-only">Loading checkout</span>
        <div aria-hidden="true" className="space-y-4">
          <Skeleton className="h-5 w-24 motion-reduce:animate-none" />
          <Skeleton className="h-2 w-full motion-reduce:animate-none" />
          <Skeleton className="h-48 w-full rounded-card motion-reduce:animate-none" />
        </div>
      </div>
    </OverlayFrame>
  );
}
