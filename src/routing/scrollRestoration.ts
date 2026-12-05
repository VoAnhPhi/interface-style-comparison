import { useEffect, useLayoutEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router";
import { withoutDetailParam } from "../domain/research/detailParam";

const STORAGE_KEY = "isr:scroll-positions";
/** Entries kept in session storage; older ones are dropped first. */
const MAX_ENTRIES = 60;
/** How long a restore waits for a lazy route to grow tall enough. */
const RESTORE_TIMEOUT_MS = 3000;
/** Any of these means the reader has taken over the scroll position. */
const READER_SCROLL_EVENTS = ["wheel", "touchstart", "keydown", "pointerdown"] as const;

type HistoryState = { key?: unknown } | null;

function readStoredPositions(): Map<string, number> {
  try {
    const stored: unknown = JSON.parse(window.sessionStorage.getItem(STORAGE_KEY) ?? "{}");
    if (stored && typeof stored === "object") {
      return new Map(Object.entries(stored).filter((entry): entry is [string, number] => typeof entry[1] === "number"));
    }
  } catch {
    // Blocked or corrupt storage: start empty.
  }

  return new Map();
}

const positions = readStoredPositions();
let persistTimer = 0;

function persistPositions() {
  window.clearTimeout(persistTimer);
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(Object.fromEntries(positions)));
  } catch {
    // Blocked storage: positions still restore within this document.
  }
}

function remember(key: string, top: number) {
  positions.delete(key);
  positions.set(key, Math.round(top));

  while (positions.size > MAX_ENTRIES) {
    const [oldest] = positions.keys();
    positions.delete(oldest);
  }

  window.clearTimeout(persistTimer);
  persistTimer = window.setTimeout(persistPositions, 250);
}

/**
 * Hands scroll restoration to the app and gives the current history entry a
 * key of its own. A document opened directly has no history state, so React
 * Router would call its entry "default", the same name every directly opened
 * entry in the tab gets. Call before the router reads the location.
 */
export function prepareScrollRestoration() {
  if ("scrollRestoration" in window.history) {
    window.history.scrollRestoration = "manual";
  }

  const state = window.history.state as HistoryState;

  if (typeof state?.key !== "string" || state.key === "default") {
    window.history.replaceState({ ...(state ?? {}), key: Math.random().toString(36).slice(2, 10) }, "");
  }

  window.addEventListener("pagehide", persistPositions);
}

/**
 * Whether this document was opened by a reload or by back or forward from
 * another document. The app then restores the saved reading position, so a
 * fragment in the URL must not move the page.
 */
export function isRestoringDocumentLoad(): boolean {
  const [entry] = (performance.getEntriesByType?.("navigation") ?? []) as PerformanceNavigationTiming[];

  return entry?.type === "reload" || entry?.type === "back_forward";
}

/**
 * Scrolls to `top` once the page is tall enough, trying every frame while a
 * lazy route is still rendering, and stops early when the reader scrolls.
 * Returns a function that cancels the restore.
 */
function restoreScroll(top: number, onDone: () => void): () => void {
  const deadline = performance.now() + RESTORE_TIMEOUT_MS;
  let frame = 0;
  let finished = false;

  const finish = () => {
    if (finished) return;
    finished = true;
    window.cancelAnimationFrame(frame);
    READER_SCROLL_EVENTS.forEach((type) => window.removeEventListener(type, finish));
    onDone();
  };
  const attempt = () => {
    const maxTop = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

    window.scrollTo({ top: Math.min(top, maxTop), left: 0, behavior: "instant" });

    if (maxTop >= top || performance.now() >= deadline) {
      finish();
      return;
    }

    frame = window.requestAnimationFrame(attempt);
  };

  READER_SCROLL_EVENTS.forEach((type) => window.addEventListener(type, finish, { passive: true }));
  attempt();

  return finish;
}

/**
 * Restores the reading position on back, forward, and reload, after the route
 * has rendered, instead of leaving it to the browser: React Router renders the
 * next route in a transition, so a browser restoring at popstate still measures
 * the previous page (Firefox then lands short or long). A new page opened from
 * a link starts at the top unless its URL names a fragment, which the page
 * itself scrolls to.
 */
export function useScrollRestoration() {
  const location = useLocation();
  const navigationType = useNavigationType();
  const currentKeyRef = useRef(location.key);
  const previousPathnameRef = useRef(location.pathname);
  const previousSearchRef = useRef(location.search);
  const handledKeyRef = useRef<string | null>(null);
  const cancelRestoreRef = useRef<(() => void) | null>(null);

  // Record the current entry's position as the reader scrolls.
  useEffect(() => {
    let frame = 0;
    const save = () => {
      frame = 0;
      if (!cancelRestoreRef.current) remember(currentKeyRef.current, window.scrollY);
    };
    const onScroll = () => {
      if (frame === 0) frame = window.requestAnimationFrame(save);
    };

    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useLayoutEffect(() => {
    // StrictMode replays effects; an entry is handled once.
    if (handledKeyRef.current === location.key) return;

    const isFirst = handledKeyRef.current === null;
    const pathChanged = previousPathnameRef.current !== location.pathname;
    // Back or forward that only opens or closes the detail panel: the reader
    // may have read on while the panel was open, so the page stays where it is.
    const onlyDetailChanged = !isFirst
      && !pathChanged
      && previousSearchRef.current !== location.search
      && withoutDetailParam(previousSearchRef.current) === withoutDetailParam(location.search);

    handledKeyRef.current = location.key;
    previousPathnameRef.current = location.pathname;
    previousSearchRef.current = location.search;
    currentKeyRef.current = location.key;
    cancelRestoreRef.current?.();

    const saved = positions.get(location.key);
    const restores = isFirst ? isRestoringDocumentLoad() : navigationType === "POP" && !onlyDetailChanged;

    if (restores && saved !== undefined) {
      const key = location.key;
      cancelRestoreRef.current = restoreScroll(saved, () => {
        cancelRestoreRef.current = null;
        remember(key, window.scrollY);
      });
      return;
    }

    if (!isFirst && !restores && pathChanged && !location.hash) {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }

    remember(location.key, window.scrollY);
  }, [location.hash, location.key, location.pathname, location.search, navigationType]);
}
