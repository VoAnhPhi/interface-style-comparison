import { focusInPageTarget } from "../../routing/focusInPageTarget";
import { revealInPageTarget } from "../../routing/revealInPageTarget";

/** Space left between the pinned chrome and a section after an in-page jump. */
const LANDING_GAP = 12;

/** Height of everything pinned above a section: the sticky header (wide layouts) and the section nav. */
export function getPinnedOffset() {
  return Array.from(document.querySelectorAll<HTMLElement>(".app-header, .dossier-tabs"))
    .filter((element) => getComputedStyle(element).position === "sticky")
    .reduce((total, element) => total + element.getBoundingClientRect().height, 0);
}

/**
 * Scrolls a dossier section in place, just below the pinned chrome, and moves
 * focus to its heading as a native fragment link would. It never writes a
 * fragment, so back and forward keep the reading position. Callers keep a
 * real `<a href="#id">` and call preventDefault only when this returns true.
 */
export function scrollToDossierSection(id: string): boolean {
  const target = document.getElementById(id);
  if (!target) return false;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({
    behavior: reduceMotion ? "auto" : "smooth",
    top: target.getBoundingClientRect().top + window.scrollY - getPinnedOffset() - LANDING_GAP,
  });
  focusInPageTarget(target);
  return true;
}

/** Any of these means the reader has taken over the scroll position. */
const READER_SCROLL_EVENTS = ["wheel", "touchstart", "keydown", "pointerdown"] as const;
/** How long a fragment landing keeps following layout changes above its target. */
const FRAGMENT_FOLLOW_MS = 3000;

/**
 * Lands a dossier fragment (a shared link or a link opened in a new tab) on
 * its target: it opens the disclosures around the target, scrolls it just
 * below the pinned chrome, and focuses its heading. Lazy specimens, images,
 * and web fonts above the target still change height after the first
 * paint, so the landing follows them until the reader scrolls or a few
 * seconds pass. Returns a function that stops following.
 */
export function landOnDossierFragment(id: string): () => void {
  const target = document.getElementById(id);
  const panel = target?.closest<HTMLElement>(".dossier-panel");
  if (!target || !panel) return () => undefined;

  revealInPageTarget(target);
  const align = () => {
    window.scrollTo({
      behavior: "instant",
      top: target.getBoundingClientRect().top + window.scrollY - getPinnedOffset() - LANDING_GAP,
    });
  };
  align();
  focusInPageTarget(target);

  let stopped = false;
  const observer = new ResizeObserver(align);
  const stop = () => {
    if (stopped) return;
    stopped = true;
    observer.disconnect();
    window.clearTimeout(timer);
    READER_SCROLL_EVENTS.forEach((type) => window.removeEventListener(type, stop));
  };
  const timer = window.setTimeout(stop, FRAGMENT_FOLLOW_MS);

  observer.observe(panel);
  READER_SCROLL_EVENTS.forEach((type) => window.addEventListener(type, stop, { passive: true }));

  return stop;
}
