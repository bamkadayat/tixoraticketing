"use client";

import { ErrorState } from "@/components/common/error-state";

/* Shown when the tickets can't be loaded; retry() loads them again on the server. */
export default function Error({ retry }: { error: unknown; retry: () => void }) {
  return (
    <div className="pb-16">
      <ErrorState
        title="Could not load your tickets"
        description="Check your connection and try again."
        onRetry={retry}
      />
    </div>
  );
}
