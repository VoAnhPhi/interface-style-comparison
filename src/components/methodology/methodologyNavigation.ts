import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type RefObject,
} from "react";
import { pinnedHeight } from "../usePublishedHeight";
import { useLocation, useNavigationType } from "react-router";
import { decodeHashId } from "../../routing/hash";
import { IN_PAGE_TARGET_ATTRIBUTE, revealInPageTarget } from "../../routing/revealInPageTarget";
import { isRestoringDocumentLoad } from "../../routing/scrollRestoration";

/** Marks an element as a scroll-spy section; its id is the section anchor. */
export const SECTION_ATTRIBUTE = "data-methodology-section";

/** Marks an always-visible anchor wrapper that owns the disclosure inside it (see revealInPageTarget). */
export const IN_PAGE_TARGET_PROPS = { [IN_PAGE_TARGET_ATTRIBUTE]: "" };

/** Remembers a methodology disclosure per history entry, keyed by a stable id. */
export function getMemoryKey(id: string) {
  return `methodology:${id}`;
}

function subscribeToHash(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  window.addEventListener("popstate", onChange);

  return () => {
    window.removeEventListener("hashchange", onChange);
    window.removeEventListener("popstate", onChange);
  };
}

function readHash() {
  return window.location.hash;
}

function readServerHash() {
  return "";
}


/**
 * The element id named by the URL fragment. Native anchor clicks fire
 * `hashchange`; router navigations use pushState and fire nothing, so the
 * location subscription re-renders the hook and the snapshot is read again.
 */
export function useHashTarget(): string | null {
  useLocation();
  const hash = useSyncExternalStore(subscribeToHash, readHash, readServerHash);

  return decodeHashId(hash);
}

export type StickyChrome = {
  headerHeight: number;
  tocBarHeight: number;
  viewportHeight: number;
};

/**
 * Measures the sticky site header and the mobile contents bar and publishes
 * them as CSS variables, so `scroll-margin-top` and the sticky offsets follow
 * the real header height at every breakpoint instead of a guessed constant.
 */
export function useStickyChrome(
  rootRef: RefObject<HTMLElement | null>,
  tocBarRef: RefObject<HTMLElement | null>,
): StickyChrome {
  const [chrome, setChrome] = useState<StickyChrome>({
    headerHeight: 0,
    tocBarHeight: 0,
    viewportHeight: 0,
  });

  useLayoutEffect(() => {
    const root = rootRef.current;

    if (!root) {
      return undefined;
    }

    const header = root.querySelector<HTMLElement>(":scope > .site-header");
    const tocBar = tocBarRef.current;

    const measure = () => {
      // Short landscape screens unpin the header; it then scrolls away and offsets nothing.
      const headerHeight = header ? Math.round(pinnedHeight(header)) : 0;
      const tocBarHeight = tocBar ? Math.round(tocBar.getBoundingClientRect().height) : 0;
      const viewportHeight = window.innerHeight;

      // Without a header element the stylesheet's fallback height stays in charge.
      if (header) root.style.setProperty("--methodology-header-height", `${headerHeight}px`);
      root.style.setProperty("--methodology-toc-bar-height", `${tocBarHeight}px`);
      setChrome((current) =>
        current.headerHeight === headerHeight
          && current.tocBarHeight === tocBarHeight
          && current.viewportHeight === viewportHeight
          ? current
          : { headerHeight, tocBarHeight, viewportHeight },
      );
    };

    measure();

    const resizeObserver = new ResizeObserver(measure);
    if (header) resizeObserver.observe(header);
    if (tocBar) resizeObserver.observe(tocBar);
    window.addEventListener("resize", measure);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [rootRef, tocBarRef]);

  return chrome;
}

const USER_SCROLL_EVENTS = ["wheel", "touchstart", "keydown", "pointerdown"] as const;

/**
 * Whether `/methodology` has already rendered in this document. A POP
 * navigation that renders it again is back or forward through history,
 * where the browser restores the reader's position; the first render of a
 * document is a direct load or reload, where the fragment decides.
 */
let hasRenderedInDocument = false;

/**
 * Focuses a definition without scrolling. The element is focusable only
 * until it loses focus: a permanent `tabindex` would let the browser's own
 * fragment navigation focus a tall section and scroll it to the center.
 */
function focusTarget(element: HTMLElement) {
  if (!element.hasAttribute("tabindex")) {
    element.setAttribute("tabindex", "-1");
    element.addEventListener("blur", () => element.removeAttribute("tabindex"), { once: true });
  }

  element.focus({ preventScroll: true });
}

/**
 * Lands a deep link such as `/methodology#criterion-usability` below the
 * sticky chrome. The browser's own fragment scroll runs before this lazy
 * route renders, so the page scrolls once on mount, moves focus to the
 * target for keyboard and screen reader users, and scrolls again after web
 * fonts settle unless the reader has already started scrolling. A collapsed
 * definition opens before the first scroll, so the page measures its real
 * height. Back and forward navigation keep the position the browser restores
 * and the disclosures the reader left open instead.
 */
export function useInitialHashScroll(targetId: string | null) {
  const navigationType = useNavigationType();
  // Read during render, written in the effect, so StrictMode's repeated
  // effect run still sees this instance as a first render.
  const initialRef = useRef({ targetId, navigationType, renderedBefore: hasRenderedInDocument });

  useLayoutEffect(() => {
    const { targetId: id, navigationType: type, renderedBefore } = initialRef.current;
    hasRenderedInDocument = true;

    if (type === "POP" && (renderedBefore || isRestoringDocumentLoad())) {
      return undefined;
    }

    const target = id ? document.getElementById(id) : null;

    if (!target) {
      // No fragment, or one that names nothing: a new page starts at the top.
      if (type !== "POP") {
        window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      }
      return undefined;
    }

    revealInPageTarget(target);

    let interrupted = false;
    const reveal = () => target.scrollIntoView({ block: "start", behavior: "instant" });
    const interrupt = () => {
      interrupted = true;
    };

    reveal();
    focusTarget(target);
    USER_SCROLL_EVENTS.forEach((type) =>
      window.addEventListener(type, interrupt, { passive: true }),
    );
    void document.fonts?.ready.then(() => {
      if (!interrupted) reveal();
    });

    return () => {
      interrupted = true;
      USER_SCROLL_EVENTS.forEach((type) => window.removeEventListener(type, interrupt));
    };
  }, []);
}

/**
 * Opens a collapsed definition when the fragment changes while the page is
 * open: a See also link, a contents link, or back and forward between two
 * fragments. The browser's own fragment scroll has already landed on the
 * always-visible row, and the opened body grows below it, so nothing moves.
 * The first render is left to `useInitialHashScroll`.
 */
export function useRevealHashTarget(targetId: string | null) {
  const lastTargetIdRef = useRef(targetId);

  useLayoutEffect(() => {
    if (lastTargetIdRef.current === targetId) {
      return;
    }

    lastTargetIdRef.current = targetId;
    const target = targetId ? document.getElementById(targetId) : null;

    if (target) {
      revealInPageTarget(target);
    }
  }, [targetId]);
}

type ActiveSectionOptions = {
  sectionIds: readonly string[];
  targetId: string | null;
  endRef: RefObject<HTMLElement | null>;
  chrome: StickyChrome;
};

function isVisibleBelowChrome(element: HTMLElement, topOffset: number) {
  const rect = element.getBoundingClientRect();

  return rect.bottom > topOffset && rect.top < window.innerHeight;
}

/**
 * Current-section scroll spy. Sections are contiguous, so the topmost section
 * crossing a band just below the sticky chrome is the current one. At the end
 * of the page, where the last short sections can never reach that band, the
 * linked section wins when it is visible, otherwise the last section does.
 * The band is measured on every pass because the sticky chrome is measured and
 * published after the first layout.
 */
export function useActiveSection({
  sectionIds,
  targetId,
  endRef,
  chrome,
}: ActiveSectionOptions): string | null {
  const [activeId, setActiveId] = useState<string | null>(null);
  const targetIdRef = useRef(targetId);
  const recomputeRef = useRef<() => void>(() => undefined);

  useEffect(() => {
    const sections = sectionIds
      .map((id) => document.getElementById(id))
      .filter((element): element is HTMLElement => element !== null);

    if (sections.length === 0) {
      return undefined;
    }

    let atEnd = false;
    let frame = 0;

    const getSectionId = (id: string | null) => {
      const element = id ? document.getElementById(id) : null;
      return element?.closest<HTMLElement>(`[${SECTION_ATTRIBUTE}]`)?.id ?? null;
    };

    const recompute = () => {
      frame = 0;
      const scrollOffset = parseFloat(getComputedStyle(sections[0]).scrollMarginTop) || 0;
      const bandTop = Math.round(scrollOffset + 8);
      const bandBottom = bandTop + Math.max(48, Math.round((window.innerHeight - bandTop) * 0.45));
      let next: string | null;

      if (atEnd) {
        const linkedSectionId = getSectionId(targetIdRef.current);
        const linkedSection = linkedSectionId ? document.getElementById(linkedSectionId) : null;

        next = linkedSection && isVisibleBelowChrome(linkedSection, scrollOffset)
          ? linkedSectionId
          : sections[sections.length - 1].id;
      } else {
        next = sections.find((section) => {
          const { top, bottom } = section.getBoundingClientRect();
          return top < bandBottom && bottom > bandTop;
        })?.id ?? null;

        if (next === null && sections[0].getBoundingClientRect().top <= bandTop) {
          // Past the last section but not at the very end: keep the last answer.
          return;
        }
      }

      setActiveId((current) => (current === next ? current : next));
    };
    const scheduleRecompute = () => {
      if (frame === 0) frame = window.requestAnimationFrame(recompute);
    };

    recomputeRef.current = recompute;
    recompute();
    window.addEventListener("scroll", scheduleRecompute, { passive: true });
    window.addEventListener("resize", scheduleRecompute);

    const end = endRef.current;
    const endObserver = end
      ? new IntersectionObserver(([entry]) => {
          atEnd = entry.isIntersecting;
          recompute();
        })
      : null;
    if (end) endObserver?.observe(end);

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scheduleRecompute);
      window.removeEventListener("resize", scheduleRecompute);
      endObserver?.disconnect();
      recomputeRef.current = () => undefined;
    };
  }, [sectionIds, endRef, chrome.headerHeight, chrome.tocBarHeight, chrome.viewportHeight]);

  useEffect(() => {
    targetIdRef.current = targetId;
    recomputeRef.current();
  }, [targetId]);

  return activeId;
}
