import { useEffect, useState, type RefObject } from "react";

type VisibleRange = { first: number; last: number };

/* Most of a card must show to count as visible, so a peeking neighbour doesn't. */
const VISIBLE_RATIO = 0.6;

/* Which cards of the row are visible now, by index, read from the layout. Read on demand, so a
   handler can measure the final position the moment a scroll ends (F1-AC3). */
export function visibleRange(list: HTMLUListElement): VisibleRange {
  const box = list.getBoundingClientRect();
  const visible: number[] = [];
  Array.from(list.children).forEach((item, index) => {
    const rect = item.getBoundingClientRect();
    const shown = Math.min(rect.right, box.right) - Math.max(rect.left, box.left);
    if (shown >= rect.width * VISIBLE_RATIO) visible.push(index);
  });
  return { first: visible[0] ?? 0, last: visible.at(-1) ?? 0 };
}

/* The visible range as state, updated while the row scrolls or resizes. */
export function useVisibleRange(listRef: RefObject<HTMLUListElement | null>): VisibleRange {
  const [range, setRange] = useState<VisibleRange>({ first: 0, last: 0 });

  useEffect(() => {
    const list = listRef.current;
    if (list === null) return;
    const update = () => {
      const next = visibleRange(list);
      setRange((prev) => (prev.first === next.first && prev.last === next.last ? prev : next));
    };
    const resize = new ResizeObserver(update);
    resize.observe(list);
    list.addEventListener("scroll", update, { passive: true });
    return () => {
      resize.disconnect();
      list.removeEventListener("scroll", update);
    };
  }, [listRef]);

  return range;
}
