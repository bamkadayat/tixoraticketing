"use client";

import { useId, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useVisibleRange, visibleRange } from "@/features/home/use-visible-range";

type CardRowProps = { count: number; children: React.ReactNode };

const navButton =
  "inline-flex size-11 items-center justify-center rounded-control border border-primary bg-primary text-white outline-none focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-blue-dark aria-disabled:cursor-not-allowed aria-disabled:border-gray-200 aria-disabled:bg-white aria-disabled:text-muted";

/* Scroll-snap row with previous/next (F1-AC3). The buttons use aria-disabled, not disabled, so focus
   stays on a button when the row reaches its end. The position is announced once a button's scroll
   settles, never during a swipe (R-A11Y-6). */
export function CardRow({ count, children }: CardRowProps) {
  const listId = useId();
  const listRef = useRef<HTMLUListElement>(null);
  const announceAfterScroll = useRef(false);
  const { first, last } = useVisibleRange(listRef);
  const [message, setMessage] = useState("");
  const atStart = first === 0;
  const atEnd = last === count - 1;

  function scroll(direction: 1 | -1) {
    const list = listRef.current;
    if (list === null || (direction === -1 ? atStart : atEnd)) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    announceAfterScroll.current = true;
    list.scrollBy({ left: direction * list.clientWidth, behavior: reduce ? "instant" : "smooth" });
  }

  function onScrollEnd(event: React.UIEvent<HTMLUListElement>) {
    if (!announceAfterScroll.current) return;
    announceAfterScroll.current = false;
    const range = visibleRange(event.currentTarget);
    setMessage(`Showing events ${String(range.first + 1)} to ${String(range.last + 1)} of ${String(count)}`);
  }

  return (
    <div className="contents">
      <div className="col-start-2 row-start-1 flex gap-2 self-end">
        <button
          type="button"
          aria-label="Previous events"
          aria-controls={listId}
          aria-disabled={atStart}
          className={navButton}
          onClick={() => {
            scroll(-1);
          }}
        >
          <ChevronLeft className="size-5" aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label="Next events"
          aria-controls={listId}
          aria-disabled={atEnd}
          className={navButton}
          onClick={() => {
            scroll(1);
          }}
        >
          <ChevronRight className="size-5" aria-hidden="true" />
        </button>
      </div>
      <ul
        id={listId}
        ref={listRef}
        onScrollEnd={onScrollEnd}
        className="col-span-full -mx-1 flex snap-x snap-mandatory scroll-px-1 gap-6 overflow-x-auto px-1 pt-1 pb-3"
      >
        {children}
      </ul>
      <p role="status" className="sr-only">
        {message}
      </p>
    </div>
  );
}
