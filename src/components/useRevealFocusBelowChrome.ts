import { useEffect, type RefObject } from "react";

/** Space kept between the pinned chrome and a revealed focus ring. */
const FOCUS_GAP = 12;

/**
 * Keeps keyboard focus from resting under sticky chrome (WCAG 2.2 focus not
 * obscured). `scroll-margin` only applies when the browser decides to scroll,
 * and Firefox does not scroll to an element that is already partly in the
 * viewport, even when a sticky header covers its top. After each keyboard
 * focus inside `rootRef`, any of `chromeSelectors` that covers the focused
 * element pushes the page down until the element sits below it.
 */
export function useRevealFocusBelowChrome(rootRef: RefObject<HTMLElement | null>, chromeSelectors: readonly string[]) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;

    let frame = 0;
    const reveal = (event: FocusEvent) => {
      const focused = event.target;
      if (!(focused instanceof HTMLElement) || !focused.matches(":focus-visible")) return;

      window.cancelAnimationFrame(frame);
      // After the browser's own focus scroll has run.
      frame = window.requestAnimationFrame(() => {
        const box = focused.getBoundingClientRect();
        let coveredTo = 0;

        for (const selector of chromeSelectors) {
          const chrome = document.querySelector(selector);
          if (!chrome || chrome.contains(focused)) continue;
          const rect = chrome.getBoundingClientRect();
          const overlaps = rect.height > 0 && box.top < rect.bottom - 0.5 && box.bottom > rect.top + 0.5
            && box.left < rect.right && box.right > rect.left;
          if (overlaps) coveredTo = Math.max(coveredTo, rect.bottom);
        }

        if (coveredTo > 0) window.scrollBy({ behavior: "instant", top: box.top - coveredTo - FOCUS_GAP });
      });
    };

    root.addEventListener("focusin", reveal);
    return () => {
      window.cancelAnimationFrame(frame);
      root.removeEventListener("focusin", reveal);
    };
  }, [chromeSelectors, rootRef]);
}
