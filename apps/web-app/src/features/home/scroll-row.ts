/* Scrolls a card row sideways, instantly under reduced motion. Only the row moves, never the page. */
export function scrollRow(list: HTMLUListElement, left: number) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  list.scrollBy({ left, behavior: reduce ? "instant" : "smooth" });
}

/* Keyboard focus in a card that isn't fully visible scrolls the row to the nearest edge that shows the
   card and its outline, kept inside the row's scroll padding (#336). Mouse focus is skipped, so a
   click on a peeking card doesn't move it away under the pointer. Measured in the next frame, after
   the browser's own focus scrolling. Gaps under 1 px are ignored (the padding still holds the
   outline): a tiny scroll makes scroll snapping jump a whole card in that direction. */
export function revealFocusedCard(list: HTMLUListElement, target: Element) {
  const card = Array.from(list.children).find((item) => item.contains(target));
  if (card === undefined || !target.matches(":focus-visible")) return;
  requestAnimationFrame(() => {
    const edge = parseFloat(getComputedStyle(list).scrollPaddingLeft) || 0;
    const box = list.getBoundingClientRect();
    const rect = card.getBoundingClientRect();
    const before = rect.left - edge - box.left;
    const after = rect.right + edge - box.right;
    if (before < -1) scrollRow(list, before);
    else if (after > 1) scrollRow(list, after);
  });
}
