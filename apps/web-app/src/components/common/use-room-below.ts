import { useCallback, type RefObject } from "react";

/* Space kept between the panel and the screen edge, as the popover's collision padding. */
const EDGE = 8;
/* The popover's gap below its trigger. */
const OFFSET = 4;

/* A ref for a popover's content. Whenever the content changes size and would not fit below the trigger,
   the page scrolls up just enough to make room, at most until the trigger nears the top. The popover is
   fixed to the screen, so without this it flips above a low trigger and passes the top edge (#298). */
export function useRoomBelow(trigger: RefObject<HTMLElement | null>) {
  return useCallback(
    (content: HTMLElement | null) => {
      if (content === null || typeof ResizeObserver === "undefined") return;
      const observer = new ResizeObserver(() => {
        const anchor = trigger.current?.getBoundingClientRect();
        if (anchor === undefined) return;
        const border = content.offsetHeight - content.clientHeight;
        const bottom = anchor.bottom + OFFSET + content.scrollHeight + border + EDGE;
        const scroll = Math.min(bottom - window.innerHeight, anchor.top - EDGE);
        if (scroll > 0) window.scrollBy({ top: scroll, behavior: "instant" });
      });
      observer.observe(content);
      return () => {
        observer.disconnect();
      };
    },
    [trigger],
  );
}
