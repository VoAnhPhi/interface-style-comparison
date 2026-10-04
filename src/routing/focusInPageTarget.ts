const HEADING_SELECTOR = "h1, h2, h3, h4, h5, h6";

/**
 * Moves keyboard focus to an in-page target after a scripted scroll, as a
 * native fragment link would, so the next Tab continues inside that section.
 * Focus goes to the section's heading when it has one, so screen readers
 * announce where the reader landed. It never scrolls by itself.
 */
export function focusInPageTarget(target: HTMLElement) {
  const focusTarget = target.matches(HEADING_SELECTOR)
    ? target
    : target.querySelector<HTMLElement>(HEADING_SELECTOR) ?? target;

  if (!focusTarget.hasAttribute("tabindex")) {
    focusTarget.setAttribute("tabindex", "-1");
  }
  focusTarget.focus({ preventScroll: true });
}
