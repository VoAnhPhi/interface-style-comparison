import { useLayoutEffect, type RefObject } from "react";

/** Height an element takes from the viewport while scrolling: its own height when sticky or fixed, else 0. */
export function pinnedHeight(element: HTMLElement): number {
  const { position } = getComputedStyle(element);
  return position === "sticky" || position === "fixed" ? element.getBoundingClientRect().height : 0;
}

type PublishedHeightOptions = {
  /**
   * Publish 0 while the element is not sticky or fixed. For a header that a
   * media query unpins (short landscape screens), so offsets below it follow.
   */
  pinnedOnly?: boolean;
};

/**
 * Measures the element that `selector` finds inside `targetRef` and publishes
 * its height as the CSS custom property `property` on the target. Sticky
 * offsets and scroll margins then follow the real height at every breakpoint
 * (the site header wraps onto two rows at 720px and below) instead of a
 * guessed constant. Without a match the stylesheet's fallback stays in charge.
 */
export function usePublishedHeight(
  targetRef: RefObject<HTMLElement | null>,
  selector: string,
  property: `--${string}`,
  { pinnedOnly = false }: PublishedHeightOptions = {},
) {
  useLayoutEffect(() => {
    const target = targetRef.current;
    const source = target?.querySelector<HTMLElement>(selector);

    if (!target || !source) {
      return undefined;
    }

    const measure = () => {
      const height = pinnedOnly ? pinnedHeight(source) : source.getBoundingClientRect().height;
      target.style.setProperty(property, `${height}px`);
    };

    measure();

    const observer = new ResizeObserver(measure);
    observer.observe(source);
    // A media query can pin or unpin the element without changing its size.
    if (pinnedOnly) window.addEventListener("resize", measure);

    return () => {
      observer.disconnect();
      if (pinnedOnly) window.removeEventListener("resize", measure);
    };
  }, [pinnedOnly, property, selector, targetRef]);
}
