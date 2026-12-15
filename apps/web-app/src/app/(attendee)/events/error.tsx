"use client";

import { ErrorState } from "@/components/common/error-state";

/* Safety net for Explore; the results have their own boundary inside the page. */
export default function Error({ retry }: { error: unknown; retry: () => void }) {
  return (
    <div className="pb-16">
      <ErrorState onRetry={retry} />
    </div>
  );
}
