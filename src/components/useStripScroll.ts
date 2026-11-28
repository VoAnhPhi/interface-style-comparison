import { useCallback, useEffect, useState, type RefObject } from "react";

/** Share of the visible width one Previous or Next press scrolls, so a card stays in view as an anchor. */
const PAGE_SHARE = 0.85;
/** Sub-pixel scroll offsets at either end still count as the end. */
const END_TOLERANCE = 1;

export type StripScrollState = { atStart: boolean; atEnd: boolean };

/**
 * Tracks whether a horizontal scroller is at either end and pages it by
 * most of its visible width. The scroll listener is passive and measured
 * once per frame; a ResizeObserver catches width changes. Paging jumps
 * instantly when the reader prefers reduced motion.
 */
export function useStripScroll(listRef: RefObject<HTMLElement | null>) {
  const [state, setState] = useState<StripScrollState>({ atStart: true, atEnd: false });

  useEffect(() => {
    const list = listRef.current;
    if (!list) return undefined;

    let frame = 0;
    const measure = () => {
      frame = 0;
      const atStart = list.scrollLeft <= END_TOLERANCE;
      const atEnd = list.scrollLeft + list.clientWidth >= list.scrollWidth - END_TOLERANCE;
      setState((previous) =>
        previous.atStart === atStart && previous.atEnd === atEnd ? previous : { atStart, atEnd });
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };

    measure();
    list.addEventListener("scroll", schedule, { passive: true });
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(schedule);
    observer?.observe(list);

    return () => {
      cancelAnimationFrame(frame);
      list.removeEventListener("scroll", schedule);
      observer?.disconnect();
    };
  }, [listRef]);

  /** Scrolls one page and returns whether that page reaches the end in its direction. */
  const scrollByPage = useCallback((direction: -1 | 1): boolean => {
    const list = listRef.current;
    if (!list) return false;

    const distance = list.clientWidth * PAGE_SHARE;
    const remaining = direction > 0 ? list.scrollWidth - list.clientWidth - list.scrollLeft : list.scrollLeft;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    list.scrollBy({ left: direction * distance, behavior: reduceMotion ? "auto" : "smooth" });

    return remaining <= distance + END_TOLERANCE;
  }, [listRef]);

  return { ...state, scrollByPage };
}
