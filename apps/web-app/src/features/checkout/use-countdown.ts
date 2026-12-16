"use client";

import { useSyncExternalStore } from "react";

const subscribe = (tick: () => void) => {
  const timer = setInterval(tick, 1000);
  return () => {
    clearInterval(timer);
  };
};

/* Whole seconds left until `expiresAt`, never below 0, read again every second. Null on the server and
   while hydrating, so both render the same markup; the real time shows right after. */
export function useCountdown(expiresAt: string): number | null {
  return useSyncExternalStore(
    subscribe,
    () => Math.max(0, Math.ceil((Date.parse(expiresAt) - Date.now()) / 1000)),
    () => null,
  );
}
