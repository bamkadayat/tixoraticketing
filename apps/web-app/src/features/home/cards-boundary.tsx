"use client";

import { catchError, type ErrorInfo } from "next/error";
import { ErrorState } from "@/components/common/error-state";

/* Catches a failed card fetch so the heading and the "Discover more events" link stay on the page.
   retry() fetches the cards again on the server (F1-AC7). */
function CardsError(_props: object, { retry }: ErrorInfo) {
  return (
    <div className="col-span-full">
      <ErrorState
        headingLevel="h3"
        title="Could not load popular events"
        description="Check your connection and try again."
        onRetry={retry}
      />
    </div>
  );
}

export const CardsBoundary = catchError(CardsError);
