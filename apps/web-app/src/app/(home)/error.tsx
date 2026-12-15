"use client";

import { ErrorState } from "@/components/common/error-state";

/* Safety net for the home page; the cards have their own boundary inside the page. */
export default function Error({ retry }: { error: unknown; retry: () => void }) {
  return (
    <div className="mx-auto max-w-[1180px] px-6 pt-32 pb-16">
      <ErrorState onRetry={retry} />
    </div>
  );
}
