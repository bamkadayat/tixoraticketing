"use client";

import { useRef, useState } from "react";
import type { OrderLine, Quote } from "@tixora/shared";
import { api } from "@/lib/api";

export type QuoteState =
  { status: "empty" } | { status: "updating" } | { status: "ready"; quote: Quote } | { status: "failed" };

const WAIT_MS = 250;

/* Prices the cart with quoteCart (Q-022, Q-041) a moment after the last change. Each request is
   numbered and only the newest answer is kept, so the total never belongs to an older cart. A read
   writes nothing, so it is called from the browser like other reads. */
export function useQuote(eventId: string) {
  const [state, setState] = useState<QuoteState>({ status: "empty" });
  const latest = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const request = (dateId: string, lines: OrderLine[]) => {
    latest.current += 1;
    const id = latest.current;
    clearTimeout(timer.current);
    if (lines.length === 0) {
      setState({ status: "empty" });
      return;
    }
    setState({ status: "updating" });
    timer.current = setTimeout(() => {
      api.quoteCart(eventId, dateId, lines).then(
        (quote) => {
          if (id === latest.current) setState({ status: "ready", quote });
        },
        () => {
          if (id === latest.current) setState({ status: "failed" });
        },
      );
    }, WAIT_MS);
  };

  return { quote: state, request };
}
