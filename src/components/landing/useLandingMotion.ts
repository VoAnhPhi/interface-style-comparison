import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { RefObject } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const MOTION_OK = "(prefers-reduced-motion: no-preference)";
/** Pointer parallax is a desktop mouse enhancement; touch and the stacked layout skip it. */
const PARALLAX_POINTER = "(min-width: 801px) and (hover: hover) and (pointer: fine)";
/** Elements reveal once their top passes 88% of the viewport height. */
const REVEAL_START = "top 88%";
/** Containers that start hidden until their scroll reveal runs. */
const REVEAL = {
  generic: "[data-reveal]",
  directionCards: ".landing-direction-card",
  criteria: ".landing-criterion, .landing-criteria-note",
  compareSubjects: ".landing-compare-subjects figure",
  levelRows: ".landing-level-row",
  historyItems: ".landing-timeline-list > li",
} as const;
const REVEAL_CONTAINERS = Object.values(REVEAL).join(", ");
/** Inline styles a reveal leaves behind; clearing them returns an element to its CSS state. */
const REVEALED = "opacity,transform,willChange";

type ContextSafe = <Handler extends (...args: never[]) => void>(handler: Handler) => Handler;

/** A timeline that brings its region in from a hidden state. */
type Entrance = { region: Element; timeline: gsap.core.Timeline };

/**
 * Landing page motion, built only inside gsap.matchMedia():
 *
 * - With `prefers-reduced-motion: reduce` no handler runs, so every element
 *   renders in its final state and nothing is hidden.
 * - There is a single motion branch that owns every ScrollTrigger. When a
 *   matchMedia switch creates or kills ScrollTriggers, ScrollTrigger loses the
 *   scroll position it recorded and its refresh leaves the page at the top, so
 *   width and pointer checks run inside handlers rather than as their own
 *   branches. The reduced-motion switch cannot avoid it and is restored.
 * - Start states are applied in useGSAP's layout effect, before first paint,
 *   which avoids a flash of content that is about to animate in.
 * - Only transforms and opacity are animated, never layout properties.
 * - Scroll reveals animate `opacity` instead of `autoAlpha`: `visibility:
 *   hidden` would drop not-yet-revealed links from the Tab order and hide
 *   headings from screen-reader navigation until the user scrolls.
 * - Reverting the context (unmount or a media change) kills every tween,
 *   quickTo and ScrollTrigger created here and removes the listeners.
 */
export function useLandingMotion(scopeRef: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      const root = scopeRef.current;

      if (!root) {
        return undefined;
      }

      const stopKeepingScroll = keepScrollThroughRefresh();
      const mm = gsap.matchMedia(root);

      mm.add(MOTION_OK, (_context, contextSafe) => {
        const safe: ContextSafe = (handler) =>
          contextSafe ? (contextSafe(handler) as typeof handler) : handler;

        const hero = createHeroEntrance(root);
        const restoreCounters = countUpResearchIndex(root);
        const closing = revealSections(root, safe);
        // The rail is hidden by CSS on the stacked layout; the scrub stays at every width.
        scrubHistoryProgress(root);
        const stopFollowingPointer = followPointer(root);
        const stopRevealOnFocus = revealOnFocus(root, safe, [hero, closing]);
        const cancelFontRefresh = refreshAfterFonts();
        const cancelHeroStart = playAfterFirstPaint(hero?.timeline);

        return () => {
          cancelHeroStart();
          restoreCounters();
          stopFollowingPointer();
          stopRevealOnFocus();
          cancelFontRefresh();
        };
      });

      return () => {
        mm.revert();
        stopKeepingScroll();
      };
    },
    { scope: scopeRef },
  );
}

function queryAll<T extends Element = HTMLElement>(root: ParentNode, selector: string): T[] {
  return Array.from(root.querySelectorAll<T>(selector));
}

function childrenOf(targets: Element[], selector: string): Element[] {
  return targets.flatMap((target) => queryAll<Element>(target, selector));
}

/**
 * ScrollTrigger refreshes after every matchMedia switch. When the switch kills
 * the last trigger (reduced motion turned on) or creates new ones (turned
 * off), ScrollTrigger wipes the scroll position it recorded and the refresh
 * ends at the top. This remembers where the page was and puts it back. It is
 * registered outside matchMedia so it outlives the switch it repairs.
 */
function keepScrollThroughRefresh(): () => void {
  let saved = 0;
  const remember = () => {
    saved = window.scrollY;
  };
  const restore = () => {
    if (saved > 0 && window.scrollY === 0) {
      window.scrollTo({ top: saved, behavior: "instant" });
    }
  };

  ScrollTrigger.addEventListener("refreshInit", remember);
  ScrollTrigger.addEventListener("refresh", restore);

  return () => {
    ScrollTrigger.removeEventListener("refreshInit", remember);
    ScrollTrigger.removeEventListener("refresh", restore);
  };
}

/** The hero entrance, built paused: its start states apply now, its clock starts later. */
function createHeroEntrance(root: HTMLElement): Entrance | null {
  const region = root.querySelector(".landing-hero");

  if (!region) {
    return null;
  }

  const q = gsap.utils.selector(region);
  const settle = { clearProps: "transform,opacity,visibility" };
  const timeline = gsap
    .timeline({ paused: true, defaults: { duration: 0.9, ease: "power3.out" } })
    .addLabel("specimens", 0.18)
    // The blob and specimens keep their inline transform: the pointer parallax writes x/y on them.
    .from(
      q(".landing-hero-blob"),
      { autoAlpha: 0, scale: 0.84, duration: 1.4, ease: "power2.out", clearProps: "opacity,visibility" },
      0,
    )
    .from(q(".landing-eyebrow"), { autoAlpha: 0, y: 14, duration: 0.6, ...settle }, 0)
    .from(
      q(".landing-title-text"),
      { yPercent: 110, duration: 1.05, ease: "power4.out", stagger: 0.12, clearProps: "transform" },
      0.08,
    )
    .from(q(".landing-hero-intro"), { autoAlpha: 0, y: 18, ...settle }, 0.42)
    // `opacity`, not `autoAlpha`: the CTAs stay in the Tab order, and focusing one finishes the entrance.
    .from(q(".landing-actions"), { opacity: 0, y: 18, ...settle }, 0.52)
    .from(q(".landing-specimen-main"), { autoAlpha: 0, yPercent: 7, scale: 0.94, duration: 1.1 }, "specimens")
    .from(
      q(".landing-specimen-side"),
      { autoAlpha: 0, yPercent: 14, scale: 0.88, stagger: 0.12, ease: "back.out(1.5)" },
      "specimens+=0.26",
    );

  return { region, timeline };
}

/**
 * Starts an animation one painted frame after mount. The mount task builds
 * every ScrollTrigger (forced layouts) and the first frame pays for a full
 * paint; starting the clock after both keeps that time out of the animation,
 * so the first frames that move are near its start.
 */
function playAfterFirstPaint(animation: gsap.core.Animation | undefined): () => void {
  if (!animation) {
    return () => undefined;
  }

  let frame = requestAnimationFrame(() => {
    frame = requestAnimationFrame(() => {
      animation.play();
    });
  });

  return () => cancelAnimationFrame(frame);
}

/**
 * Counts the index numbers up when the strip enters the viewport. The real
 * value stays in the DOM (`.landing-count-final`, transparent while counting)
 * so assistive technology always reads the final number; the moving digits
 * are drawn in an aria-hidden twin that occupies the same grid cell.
 */
function countUpResearchIndex(root: HTMLElement): () => void {
  const twins: HTMLElement[] = [];

  queryAll(root, "[data-count-to]").forEach((counter) => {
    const finalValue = counter.querySelector<HTMLElement>(".landing-count-final");
    const live = counter.querySelector<HTMLElement>(".landing-count-live");
    const target = Number(counter.dataset.countTo);

    if (!finalValue || !live || !Number.isFinite(target)) {
      return;
    }

    const tally = { value: 0 };
    twins.push(live);
    live.textContent = "0";
    gsap.set(finalValue, { opacity: 0 });
    gsap.to(tally, {
      value: target,
      duration: 1.4,
      ease: "power2.out",
      snap: { value: 1 },
      onUpdate: () => {
        live.textContent = String(tally.value);
      },
      onComplete: () => {
        gsap.set(finalValue, { clearProps: "opacity" });
        live.textContent = "";
      },
      // Starts as soon as the strip enters, so a placeholder "0" is never visible on screen.
      scrollTrigger: { trigger: counter, start: "top bottom", once: true },
    });
  });

  return () => {
    twins.forEach((live) => {
      live.textContent = "";
    });
  };
}

/** Sets up every scroll reveal, top to bottom, and returns the closing entrance. */
function revealSections(root: HTMLElement, safe: ContextSafe): Entrance | null {
  revealOnEnter(queryAll(root, REVEAL.generic), safe, { y: 24, stagger: 0.08 });
  revealDirectionCards(queryAll(root, REVEAL.directionCards), safe);
  revealOnEnter(queryAll(root, REVEAL.criteria), safe, { y: 30, stagger: 0.08 });
  revealOnEnter(queryAll(root, REVEAL.compareSubjects), safe, { y: 34, stagger: 0.12 });
  popVersusBadge(root);
  revealLevelRows(queryAll(root, REVEAL.levelRows), safe);
  revealHistoryItems(queryAll(root, REVEAL.historyItems), safe);

  return revealClosing(root);
}

/**
 * Keyboard safety net: focus can land on an element whose reveal has not run
 * yet or is still running, and a reveal that starts later would fade it out
 * again. Whatever receives focus is put in its final state at once and its
 * pending tweens are killed, so the focus ring is visible on the first frame.
 * `overwrite: true` does the killing: unlike gsap.killTweensOf() in GSAP
 * 3.15, it also reaches one target's share of a staggered batch tween.
 */
function revealOnFocus(root: HTMLElement, safe: ContextSafe, entrances: Array<Entrance | null>): () => void {
  const onFocusIn = safe((event: FocusEvent) => {
    const target = event.target instanceof Element ? event.target : null;

    if (!target) {
      return;
    }

    entrances.forEach((entrance) => {
      if (entrance?.region.contains(target) && entrance.timeline.progress() < 1) {
        entrance.timeline.progress(1);
      }
    });

    const container = target.closest(REVEAL_CONTAINERS);

    if (container) {
      gsap.set([container, ...childrenOf([container], ".landing-level, img")], {
        opacity: 1,
        y: 0,
        scale: 1,
        overwrite: true,
        clearProps: REVEALED,
      });
    }
  });

  root.addEventListener("focusin", onFocusIn);

  return () => {
    root.removeEventListener("focusin", onFocusIn);
  };
}

function revealOnEnter(
  targets: HTMLElement[],
  safe: ContextSafe,
  { y, stagger }: { y: number; stagger: number },
) {
  if (targets.length === 0) {
    return;
  }

  gsap.set(targets, { opacity: 0, y, willChange: "transform, opacity" });
  ScrollTrigger.batch(targets, {
    start: REVEAL_START,
    once: true,
    onEnter: safe((batch: Element[]) => {
      gsap.to(batch, {
        opacity: 1,
        y: 0,
        duration: 0.85,
        ease: "power3.out",
        stagger,
        overwrite: true,
        clearProps: REVEALED,
      });
    }),
  });
}

function revealDirectionCards(cards: HTMLElement[], safe: ContextSafe) {
  if (cards.length === 0) {
    return;
  }

  gsap.set(cards, { opacity: 0, y: 36, willChange: "transform, opacity" });
  gsap.set(childrenOf(cards, "img"), { scale: 1.08 });
  ScrollTrigger.batch(cards, {
    start: REVEAL_START,
    once: true,
    onEnter: safe((batch: Element[]) => {
      gsap
        .timeline({ defaults: { ease: "power3.out" } })
        .to(batch, { opacity: 1, y: 0, duration: 0.9, stagger: 0.09, clearProps: REVEALED })
        .to(
          childrenOf(batch, "img"),
          { scale: 1, duration: 1.3, ease: "power2.out", stagger: 0.09, clearProps: "transform" },
          0,
        );
    }),
  });
}

function popVersusBadge(root: HTMLElement) {
  const versus = root.querySelector(".landing-versus");

  if (!versus) {
    return;
  }

  // The badge is centered with the CSS `translate` property, so scaling the
  // transform here never fights its positioning.
  gsap.from(versus, {
    opacity: 0,
    scale: 0.3,
    rotation: -60,
    duration: 0.7,
    ease: "back.out(2)",
    clearProps: "opacity,transform",
    scrollTrigger: { trigger: versus, start: "top 85%", once: true },
  });
}

function revealLevelRows(rows: HTMLElement[], safe: ContextSafe) {
  if (rows.length === 0) {
    return;
  }

  gsap.set(rows, { opacity: 0, y: 18 });
  gsap.set(childrenOf(rows, ".landing-level"), { opacity: 0, scale: 0.82 });
  ScrollTrigger.batch(rows, {
    start: REVEAL_START,
    once: true,
    onEnter: safe((batch: Element[]) => {
      gsap
        .timeline({ defaults: { ease: "power3.out" } })
        .to(batch, { opacity: 1, y: 0, duration: 0.7, stagger: 0.07, clearProps: "opacity,transform" })
        .to(
          childrenOf(batch, ".landing-level"),
          { opacity: 1, scale: 1, duration: 0.55, ease: "back.out(1.8)", stagger: 0.045, clearProps: "opacity,transform" },
          0.18,
        );
    }),
  });
}

function revealHistoryItems(items: HTMLElement[], safe: ContextSafe) {
  if (items.length === 0) {
    return;
  }

  gsap.set(items, { opacity: 0, y: 26, willChange: "transform, opacity" });
  gsap.set(childrenOf(items, "img"), { scale: 1.14 });
  ScrollTrigger.batch(items, {
    start: "top 90%",
    once: true,
    onEnter: safe((batch: Element[]) => {
      gsap
        .timeline({ defaults: { ease: "power3.out" } })
        .to(batch, { opacity: 1, y: 0, duration: 0.8, stagger: 0.1, clearProps: REVEALED })
        .to(
          childrenOf(batch, "img"),
          { scale: 1, duration: 1.2, ease: "power2.out", stagger: 0.1, clearProps: "transform" },
          0,
        );
    }),
  });
}

function revealClosing(root: HTMLElement): Entrance | null {
  const region = root.querySelector(".landing-closing");

  if (!region) {
    return null;
  }

  const q = gsap.utils.selector(region);
  const timeline = gsap
    .timeline({
      // Clearing the inline transform also drops GSAP's inline `translate: none`,
      // so the CTA's CSS hover lift (the `translate` property) works again.
      defaults: { duration: 0.8, ease: "power3.out", clearProps: "opacity,transform" },
      scrollTrigger: { trigger: region, start: "top 78%", once: true },
    })
    .from(q(".landing-closing-icon"), { opacity: 0, scale: 0.4, rotation: -30, duration: 0.7, ease: "back.out(2)" })
    .from(q("h2"), { opacity: 0, y: 28 }, 0.12)
    .from(q("p"), { opacity: 0, y: 18 }, 0.26)
    .from(q(".landing-button"), { opacity: 0, y: 16, scale: 0.96 }, 0.36);

  return { region, timeline };
}

/** A scrubbed accent line that fills the history rail as the timeline crosses the viewport. */
function scrubHistoryProgress(root: HTMLElement) {
  const timeline = root.querySelector(".landing-timeline");
  const progress = timeline?.querySelector(".landing-timeline-progress");

  if (!timeline || !progress) {
    return;
  }

  gsap.fromTo(
    progress,
    { scaleX: 0 },
    {
      scaleX: 1,
      ease: "none",
      scrollTrigger: { trigger: timeline, start: "top 75%", end: "bottom 55%", scrub: 0.6 },
    },
  );
}

/**
 * Depth parallax on the hero specimens for a mouse on the wide layout; one
 * reused quickTo per axis and layer. The media check runs on each move, not
 * as a matchMedia branch (see useLandingMotion). No permanent `will-change`:
 * GSAP promotes the layers only while they move, so captions stay crisp at rest.
 */
function followPointer(root: HTMLElement): () => void {
  const hero = root.querySelector<HTMLElement>(".landing-hero");
  const layers = queryAll(root, ".landing-hero [data-depth]");

  if (!hero || layers.length === 0) {
    return () => undefined;
  }

  const parallax = window.matchMedia(PARALLAX_POINTER);
  const movers = layers.map((layer) => ({
    depth: Number(layer.dataset.depth) || 0,
    x: gsap.quickTo(layer, "x", { duration: 0.9, ease: "power3.out" }),
    y: gsap.quickTo(layer, "y", { duration: 0.9, ease: "power3.out" }),
  }));
  let displaced = false;

  const settle = () => {
    if (!displaced) {
      return;
    }

    displaced = false;
    movers.forEach(({ x, y }) => {
      x(0);
      y(0);
    });
  };
  const onMove = (event: PointerEvent) => {
    if (event.pointerType !== "mouse" || !parallax.matches) {
      settle();
      return;
    }

    const offsetX = event.clientX / window.innerWidth - 0.5;
    const offsetY = event.clientY / window.innerHeight - 0.5;
    displaced = true;
    movers.forEach(({ depth, x, y }) => {
      x(offsetX * depth);
      y(offsetY * depth);
    });
  };

  hero.addEventListener("pointermove", onMove, { passive: true });
  hero.addEventListener("pointerleave", settle);

  return () => {
    hero.removeEventListener("pointermove", onMove);
    hero.removeEventListener("pointerleave", settle);
  };
}

/** Web fonts change text metrics, so trigger positions are re-measured once when they finish loading. */
function refreshAfterFonts(): () => void {
  const fonts = typeof document === "undefined" ? undefined : document.fonts;

  if (!fonts || fonts.status === "loaded") {
    return () => undefined;
  }

  let active = true;
  void fonts.ready.then(() => {
    if (active) {
      ScrollTrigger.refresh();
    }
  });

  return () => {
    active = false;
  };
}
