/** A collapsed disclosure that opens when the in-page target owning it is linked. */
export const OPEN_ON_TARGET_ATTRIBUTE = "data-open-on-target";
/** Marks an element a deep link can land on, so it owns the disclosures inside it. */
export const IN_PAGE_TARGET_ATTRIBUTE = "data-in-page-target";

/**
 * Opens the collapsed disclosures a deep link should show before the page
 * scrolls to it: every `hidden="until-found"` block around the target (its
 * owner hears the same beforematch event find-in-page sends), every <details>
 * around it, and every details[data-open-on-target] inside it that no nested
 * target owns. Returns whether anything opened, so a page can re-measure its
 * layout.
 */
export function revealInPageTarget(target: HTMLElement): boolean {
  let opened = false;

  for (let folded = target.closest<HTMLElement>('[hidden="until-found"]'); folded; folded = folded.parentElement?.closest<HTMLElement>('[hidden="until-found"]') ?? null) {
    folded.dispatchEvent(new Event("beforematch", { bubbles: true }));
    folded.removeAttribute("hidden");
    opened = true;
  }

  const open = (details: HTMLDetailsElement) => {
    if (details.open) return;
    details.open = true;
    opened = true;
  };

  for (
    let details = target.parentElement?.closest("details");
    details;
    details = details.parentElement?.closest("details")
  ) {
    open(details);
  }

  target.querySelectorAll<HTMLDetailsElement>(`details[${OPEN_ON_TARGET_ATTRIBUTE}]`).forEach((details) => {
    if (details.closest(`[${IN_PAGE_TARGET_ATTRIBUTE}]`) === target) {
      open(details);
    }
  });

  return opened;
}
