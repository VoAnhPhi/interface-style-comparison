import { useLayoutEffect, type RefObject } from "react";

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
) {
  useLayoutEffect(() => {
    const target = targetRef.current;
    const source = target?.querySelector<HTMLElement>(selector);

    if (!target || !source) {
      return undefined;
    }

    const measure = () => {
      target.style.setProperty(property, `${source.getBoundingClientRect().height}px`);
    };

    measure();

    const observer = new ResizeObserver(measure);
    observer.observe(source);

    return () => observer.disconnect();
  }, [property, selector, targetRef]);
}
