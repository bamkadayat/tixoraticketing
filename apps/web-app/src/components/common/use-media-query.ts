import { useCallback, useSyncExternalStore } from "react";

/* Whether a media query matches, e.g. "(min-width: 40rem)". False on the server, so phones never get a
   desktop layout first. */
export function useMediaQuery(query: string) {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const list = window.matchMedia(query);
      list.addEventListener("change", onChange);
      return () => {
        list.removeEventListener("change", onChange);
      };
    },
    [query],
  );
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
}
