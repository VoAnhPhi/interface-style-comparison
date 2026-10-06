import { focusInPageTarget } from "../../routing/focusInPageTarget";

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
