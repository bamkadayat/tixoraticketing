"use client";

import { ErrorState } from "@/components/common/error-state";
import { OverlayFrame } from "@/features/checkout/overlay-frame";

/* The event or hold could not be loaded; the error shows in the card, not as a toast. */
export default function Error({ retry }: { error: unknown; retry: () => void }) {
  return (
    <OverlayFrame>
      <ErrorState title="Checkout could not load" onRetry={retry} />
    </OverlayFrame>
  );
}
