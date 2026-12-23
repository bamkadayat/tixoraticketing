"use client";

import { ErrorState } from "@/components/common/error-state";
import { TicketsHeading } from "@/features/my-tickets/tickets-heading";

type TicketsErrorProps = { retry: () => void };

/* Shown when the tickets can't be loaded, under the page's own heading; retry() loads them again on
   the server. */
export function TicketsError({ retry }: TicketsErrorProps) {
  return (
    <div className="relative pb-16">
      <TicketsHeading />
      <div className="mt-10">
        <ErrorState
          title="Could not load your tickets"
          description="Check your connection and try again."
          onRetry={retry}
        />
      </div>
    </div>
  );
}
