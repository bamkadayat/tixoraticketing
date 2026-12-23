"use client";

import { TicketsError } from "@/features/my-tickets/tickets-error";

export default function Error({ retry }: { error: unknown; retry: () => void }) {
  return <TicketsError retry={retry} />;
}
