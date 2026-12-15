"use client";

import { useEffect, useRef } from "react";
import { catchError, type ErrorInfo } from "next/error";
import { ErrorState } from "@/components/common/error-state";

type ResultsErrorProps = { url: string };

/* Catches a failed results fetch so the heading, search and sort stay on the page. retry() fetches the
   results again on the server. The error only clears by itself on a new route, not on new search
   params, so a new search on /events resets it here; the navigation already brought the new results. */
function ResultsError({ url }: ResultsErrorProps, { retry, reset }: ErrorInfo) {
  return <ResultsErrorState url={url} retry={retry} reset={reset} />;
}

function ResultsErrorState({ url, retry, reset }: ResultsErrorProps & Omit<ErrorInfo, "error">) {
  const failedUrl = useRef(url);
  useEffect(() => {
    if (url !== failedUrl.current) reset();
  }, [url, reset]);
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
