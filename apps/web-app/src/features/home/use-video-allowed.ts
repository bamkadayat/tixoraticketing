import { useSyncExternalStore } from "react";

const reduceMotion = "(prefers-reduced-motion: reduce)";

/* TypeScript's DOM types have no Network Information API (Chromium only). */
type NavigatorWithConnection = Navigator & { connection?: { saveData?: boolean } };

function subscribe(onChange: () => void) {
  const query = window.matchMedia(reduceMotion);
  query.addEventListener("change", onChange);
  window.addEventListener("load", onChange);
  return () => {
    query.removeEventListener("change", onChange);
    window.removeEventListener("load", onChange);
  };
}

/* Waiting for the load event means the hero photo has painted first. A video that painted before a slow
   photo became the LCP element in measurements; once the photo is the LCP, the same-sized video can't
   replace it (F1-AC-V4). */
function getSnapshot() {
  const saveData = (navigator as NavigatorWithConnection).connection?.saveData === true;
  const loaded = document.readyState === "complete";
  return loaded && !saveData && !window.matchMedia(reduceMotion).matches;
}

/* The server never renders the video, so reduced motion, Save-Data and no-JS visitors never get a
   <source> to download (F1-AC-V3, Q-039). Turning on reduced motion mid-visit removes the video. */
function getServerSnapshot() {
  return false;
}

export function useVideoAllowed() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
