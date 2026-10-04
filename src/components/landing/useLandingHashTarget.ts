import { useLayoutEffect, useRef, type RefObject } from "react";
import { useLocation, useNavigationType } from "react-router";
import { decodeHashId } from "../../routing/hash";

/** Any of these means the reader has taken over the scroll position. */
const READER_SCROLL_EVENTS = ["wheel", "touchstart", "keydown", "pointerdown"] as const;
/** Longest wait for web fonts before landing on the fragment anyway. */
const FONT_WAIT_MS = 1000;

/** Set by the first landing render in this document. */
let hasRenderedInDocument = false;

function isBackForwardDocumentLoad(): boolean {
  const [entry] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];

  return entry?.type === "back_forward";
}

/**
 * The landing is lazy-loaded, so on a direct visit to "/#compare" the browser
 * looks for the fragment before the section exists and stays at the top. On
 * mount this scrolls a fragment that names a landing element into view, for
 * a link (PUSH or REPLACE) and for the document's own load, but not for back
 * and forward, which keep the position the browser restores. The landing nav
 * is not sticky, so no offset applies.
 *
 * While web fonts are still loading it lands once they have: swapping a font
 * in reflows the target's own heading, which on screen is a layout shift.
 * That wait also lets the motion hook's ScrollTrigger refresh (registered
 * earlier) run first. It is capped, and dropped if the reader starts scrolling.
 */
export function useLandingHashTarget(rootRef: RefObject<HTMLElement | null>) {
  const { hash } = useLocation();
  const navigationType = useNavigationType();
  // Read during render and written in the effect, so StrictMode's repeated
  // effect run still sees this instance as the first render it was.
  const initialEntryRef = useRef({ hash, navigationType, renderedBefore: hasRenderedInDocument });

  useLayoutEffect(() => {
    const { hash: initialHash, navigationType: initialType, renderedBefore } = initialEntryRef.current;

    hasRenderedInDocument = true;

    if (initialType === "POP" && (renderedBefore || isBackForwardDocumentLoad())) {
      return undefined;
    }

    const root = rootRef.current;
    const targetId = decodeHashId(initialHash);
    const target = root && targetId ? document.getElementById(targetId) : null;

    if (!root || !target || !root.contains(target)) {
      return undefined;
    }

    const align = () => target.scrollIntoView({ block: "start", behavior: "instant" });

    if (!document.fonts || document.fonts.status === "loaded") {
      align();
      return undefined;
    }

    let settled = false;
    let timer = 0;
    let frame = 0;
    const settle = (land: boolean) => {
      if (settled) {
        return;
      }

      settled = true;
      window.clearTimeout(timer);
      cancelAnimationFrame(frame);
      READER_SCROLL_EVENTS.forEach((type) => window.removeEventListener(type, onReader));

      if (land) {
        align();
      }
    };
    const onReader = () => settle(false);

    timer = window.setTimeout(() => settle(true), FONT_WAIT_MS);
    READER_SCROLL_EVENTS.forEach((type) => window.addEventListener(type, onReader, { passive: true }));
    void document.fonts.ready.then(() => {
      // The swap reflows in the next frame. Landing one painted frame later
      // keeps that reflow apart from the jump, so it never shifts the target.
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => settle(true));
      });
    });

    return () => settle(false);
  }, [rootRef]);
}
