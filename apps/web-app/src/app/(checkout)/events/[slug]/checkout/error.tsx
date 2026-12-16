"use client";

import { ErrorState } from "@/components/common/error-state";
import { CheckoutFrame } from "@/features/checkout/checkout-frame";

/* The event or hold could not be loaded; the error shows on the page with a retry. */
export default function Error({ retry }: { error: unknown; retry: () => void }) {
  return (
    <CheckoutFrame>
      <ErrorState title="Checkout could not load" onRetry={retry} />
    </CheckoutFrame>
  );
}
