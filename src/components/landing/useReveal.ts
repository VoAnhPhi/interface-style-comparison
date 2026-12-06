import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import type { RefObject } from "react";

gsap.registerPlugin(useGSAP);

const REDUCED = "(prefers-reduced-motion: reduce)";

/**
 * Plays `build` once, the first time `rootRef` scrolls a fifth into view.
 * `build` returns the timeline; its first frame is applied at once so nothing
 * flashes in its end state first. Under reduced motion nothing runs and the
 * section stays as drawn. Elements already above the viewport (a reader who
 * landed lower on the page) are never hidden.
 *
 * It uses IntersectionObserver rather than ScrollTrigger on purpose: with
 * ScrollTrigger on the page, a media-query change ran a global refresh that
 * scrolled the reader to the top (see LandingHero).
 */
export function useReveal(rootRef: RefObject<HTMLElement | null>, build: (root: HTMLElement) => gsap.core.Timeline) {
  useGSAP((_context, contextSafe) => {
    const root = rootRef.current;
    if (!root || !contextSafe || window.matchMedia(REDUCED).matches) return;
    if (root.getBoundingClientRect().bottom < 0) return;

    const timeline = build(root).pause(0);
    const play = contextSafe(() => timeline.play());
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      observer.disconnect();
      play();
    }, { threshold: 0.2 });
    observer.observe(root);

    return () => observer.disconnect();
  }, { scope: rootRef });
}
