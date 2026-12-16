import { Skeleton } from "@/components/ui/skeleton";
import { CheckoutFrame } from "@/features/checkout/checkout-frame";

export default function Loading() {
  return (
    <CheckoutFrame>
      <div role="status" aria-live="polite">
        <span className="sr-only">Loading checkout</span>
        <div aria-hidden="true" className="flex flex-col items-center gap-8">
          <Skeleton className="h-10 w-64 max-w-full motion-reduce:animate-none" />
          <Skeleton className="h-48 w-full rounded-card motion-reduce:animate-none" />
        </div>
      </div>
    </CheckoutFrame>
  );
}
