"use client";

import { useId, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { revealFocusedCard, scrollRow } from "@/features/home/scroll-row";
import { useVisibleRange, visibleRange } from "@/features/home/use-visible-range";

type CardRowProps = {
  count: number;
  /* What the row holds, in the plural, for the button names and the announcement. */
  noun: string;
  /* Hides the buttons where every card fits, e.g. "lg:hidden". */
  navClassName?: string;
  children: React.ReactNode;
};

const navButton =
  "inline-flex size-11 items-center justify-center rounded-control border border-primary bg-white text-primary outline-none focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-blue-dark aria-disabled:cursor-not-allowed aria-disabled:border-transparent aria-disabled:bg-gray-50 aria-disabled:text-gray-400";

/* Scroll-snap row with previous/next (F1-AC3). The buttons use aria-disabled, not disabled, so focus
   stays on a button when the row reaches its end. The position is announced once a button's scroll
   settles, never during a swipe (R-A11Y-6). The 6 px padding leaves room for a card's focus outline. */
export function CardRow({ count, noun, navClassName, children }: CardRowProps) {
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
    announceAfterScroll.current = true;
    scrollRow(list, direction * list.clientWidth);
  }

  function onScrollEnd(event: React.UIEvent<HTMLUListElement>) {
    if (!announceAfterScroll.current) return;
    announceAfterScroll.current = false;
    const range = visibleRange(event.currentTarget);
    setMessage(`Showing ${noun} ${String(range.first + 1)} to ${String(range.last + 1)} of ${String(count)}`);
  }

  return (
    <div className="contents">
      <div className={cn("col-start-2 row-start-1 flex gap-2 self-end", navClassName)}>
        <button
          type="button"
          aria-label={`Previous ${noun}`}
          aria-controls={listId}
          aria-disabled={atStart}
          className={navButton}
          onClick={() => {
            scroll(-1);
          }}
        >
          <ArrowLeft className="size-5" aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label={`Next ${noun}`}
          aria-controls={listId}
          aria-disabled={atEnd}
          className={navButton}
          onClick={() => {
            scroll(1);
          }}
        >
          <ArrowRight className="size-5" aria-hidden="true" />
        </button>
      </div>
      <ul
        id={listId}
        ref={listRef}
        onScrollEnd={onScrollEnd}
        onFocus={(event) => {
          revealFocusedCard(event.currentTarget, event.target);
        }}
        className="col-span-full -mx-1.5 flex snap-x snap-mandatory scroll-px-1.5 gap-6 overflow-x-auto px-1.5 pt-1.5 pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </ul>
      <p role="status" className="sr-only">
        {message}
      </p>
    </div>
  );
}
