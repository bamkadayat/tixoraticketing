"use client";

import { catchError, type ErrorInfo } from "next/error";
import { ErrorState } from "@/components/common/error-state";

/* Catches a failed results fetch so the heading, search and sort stay on the page.
   retry() fetches the results again on the server. */
function ResultsError(_props: object, { retry }: ErrorInfo) {
  return (
    <ErrorState
      headingLevel="h3"
      title="Could not load events"
      description="Check your connection and try again."
      onRetry={retry}
    />
  );
}

export const ResultsBoundary = catchError(ResultsError);
