import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef, type RefObject } from "react";
import { useLocation, useNavigationType } from "react-router";
import { isRestoringDocumentLoad } from "../../routing/scrollRestoration";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** Elements start their reveal when their top crosses this share of the viewport. */
const REVEAL_LINE = 0.88;
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
/** Anchor jumps longer than this many viewport heights skip smooth scrolling. */
const MAX_SMOOTH_SCROLL_SCREENS = 3;

/**
 * Disclosures with this attribute open when the anchor target that owns them
 * is linked, such as a movement card's collapsed details on small screens.
 */
const OPEN_ON_TARGET_ATTRIBUTE = "data-evo-open-on-target";

function isBelowRevealLine(element: Element, line = REVEAL_LINE): boolean {
  return element.getBoundingClientRect().top > window.innerHeight * line;
}

/**
 * Re-measures every ScrollTrigger after a disclosure changes the page height.
 * The safe refresh coalesces calls and waits until scrolling stops: a forced
 * refresh resets the scroll position to measure, which cancels a smooth
 * anchor scroll that is still on its way to a card it just opened.
 */
export function requestScrollTriggerRefresh() {
  ScrollTrigger.refresh(true);
}

/** Opens the collapsed disclosures a deep link should show: its own and any around it. */
function openTargetDisclosures(target: HTMLElement) {
  for (
    let details = target.parentElement?.closest("details");
    details;
    details = details.parentElement?.closest("details")
  ) {
    details.open = true;
  }

  target.querySelectorAll<HTMLDetailsElement>(`details[${OPEN_ON_TARGET_ATTRIBUTE}]`).forEach((details) => {
    if (details.closest(".evo-anchor-target") === target) {
      details.open = true;
    }
  });
}

/**
 * Runs `callback` once, the first time the trigger reaches `start`, including
 * when a jump (anchor link, find in page) scrolls straight past it.
 */
export function whenScrolledInto(
  trigger: Element,
  start: string,
  callback: () => void,
): ScrollTrigger {
  let hasRun = false;
  const run = () => {
    if (!hasRun) {
      hasRun = true;
      callback();
    }
  };

  return ScrollTrigger.create({
    onEnter: run,
    onEnterBack: run,
    onLeave: run,
    start,
    trigger,
  });
}

/**
 * Page motion for `/evolution`. Everything is set up inside one
 * `gsap.matchMedia()` query, so reduced-motion users get a static page and a
 * preference change reverts every tween and ScrollTrigger. Only transform and
 * opacity animate; content above the reveal line is never hidden, and hidden
 * content keeps `visibility` so it stays in the accessibility tree and in
 * find-in-page results.
 */
export function useEvolutionMotion(scope: RefObject<HTMLElement | null>) {
  useGSAP(() => {
    const root = scope.current;

    if (!root) {
      return undefined;
    }

    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const q = gsap.utils.selector(root);

      gsap.timeline({ defaults: { ease: "power3.out" } })
        .from(q("[data-evo-intro]"), {
          clearProps: "opacity,transform",
          duration: 0.75,
          opacity: 0,
          stagger: 0.08,
          y: 20,
        })
        .from(q(".evo-hero-span-line"), {
          clearProps: "transform",
          duration: 1.1,
          ease: "power2.inOut",
          scaleX: 0,
          transformOrigin: "left center",
        }, 0.25)
        .from(q(".evo-hero-span-dot"), {
          clearProps: "opacity,transform",
          duration: 0.45,
          ease: "back.out(2.2)",
          opacity: 0,
          scale: 0,
          stagger: 0.035,
        }, 0.6);

      const pending = q("[data-evo-reveal]").filter((element) => isBelowRevealLine(element));
      const reveal = (batch: Element[]) => gsap.to(batch, {
        clearProps: "opacity,transform",
        duration: 0.75,
        ease: "power3.out",
        opacity: 1,
        overwrite: true,
        stagger: 0.08,
        y: 0,
      });

      if (pending.length > 0) {
        gsap.set(pending, { opacity: 0, y: 28 });
        ScrollTrigger.batch(pending, {
          batchMax: 4,
          interval: 0.1,
          onEnter: reveal,
          onEnterBack: reveal,
          onLeave: reveal,
          start: `top ${REVEAL_LINE * 100}%`,
        });
      }

      const chart = q(".evo-periods")[0];
      const bars = q(".evo-period-bar");

      if (chart && bars.length > 0) {
        const growBars = (delay = 0) => gsap.fromTo(bars, { scaleX: 0 }, {
          clearProps: "transform",
          delay,
          duration: 0.9,
          ease: "power3.out",
          scaleX: 1,
          stagger: 0.045,
          transformOrigin: "left center",
        });

        if (isBelowRevealLine(chart, 0.92)) {
          gsap.set(bars, { scaleX: 0, transformOrigin: "left center" });
          whenScrolledInto(chart, "top 85%", () => growBars());
        } else if (chart.getBoundingClientRect().bottom > 0) {
          growBars(0.5);
        }
      }

      const timeline = q(".evo-timeline")[0];
      const fill = q(".evo-rail-fill")[0];

      if (timeline && fill) {
        gsap.fromTo(fill, { scaleY: 0 }, {
          ease: "none",
          scaleY: 1,
          scrollTrigger: {
            end: "bottom 60%",
            scrub: 0.4,
            start: "top 60%",
            trigger: timeline,
          },
        });
      }

      const items = q(".evo-timeline-item");

      items.forEach((item) => {
        ScrollTrigger.create({
          end: "bottom 60%",
          onEnter: () => item.classList.add("is-reached"),
          onLeaveBack: () => item.classList.remove("is-reached"),
          onToggle: (self) => item.classList.toggle("is-current", self.isActive),
          start: "top 60%",
          trigger: item,
        });
      });

      return () => {
        items.forEach((item) => item.classList.remove("is-current", "is-reached"));
      };
    });

    let isActive = true;
    void document.fonts.ready.then(() => {
      if (isActive) {
        ScrollTrigger.refresh();
      }
    });

    return () => {
      isActive = false;
      mm.revert();
    };
  }, { scope });
}

function readHashId(hash: string): string | null {
  if (hash.length <= 1) {
    return null;
  }

  try {
    return decodeURIComponent(hash.slice(1));
  } catch {
    return null;
  }
}

/** Set by the first Evolution render in this document. */
let hasRenderedInDocument = false;

/**
 * Scrolls to `location.hash` on a direct load and on every in-page anchor
 * navigation, moves focus to the target, and flashes it so the reader sees
 * where they landed. Without a hash, a fresh navigation starts at the top.
 * Back, forward, and reload return to the reader's saved position instead,
 * which the app restores (src/routing/scrollRestoration.ts).
 */
export function useHashTarget() {
  const location = useLocation();
  const navigationType = useNavigationType();
  // The entry this page instance was opened on. A key instead of a flag flipped
  // in the effect keeps StrictMode's repeated effect run a first load as well.
  const initialKeyRef = useRef(location.key);
  // Whether the page rendered earlier in this document: a remount on back or
  // forward is then not the document's first load.
  const renderedBeforeRef = useRef(hasRenderedInDocument);
  const previousTargetRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    hasRenderedInDocument = true;

    const isInitial = location.key === initialKeyRef.current;
    const id = readHashId(location.hash);

    if (!id) {
      if (navigationType === "PUSH") {
        window.scrollTo({ behavior: "auto", top: 0 });
      }
      return undefined;
    }

    if (navigationType === "POP" && (!isInitial || renderedBeforeRef.current || isRestoringDocumentLoad())) {
      return undefined;
    }

    const target = document.getElementById(id);

    if (!target) {
      return undefined;
    }

    // Smooth scrolling only helps for short in-page hops. First loads, back and
    // forward, long jumps, and reduced motion arrive instantly.
    const distance = Math.abs(target.getBoundingClientRect().top);
    const isShortHop = distance <= window.innerHeight * MAX_SMOOTH_SCROLL_SCREENS;
    const smooth = !isInitial
      && navigationType === "PUSH"
      && isShortHop
      && !window.matchMedia(REDUCED_MOTION_QUERY).matches;

    // A target still waiting for its scroll reveal must be visible on arrival,
    // with the details it collapses on small screens already open.
    gsap.set(target, { clearProps: "opacity,transform" });
    openTargetDisclosures(target);
    target.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" });

    if (target.hasAttribute("tabindex")) {
      target.focus({ preventScroll: true });
    }

    previousTargetRef.current?.classList.remove("is-target");
    target.classList.remove("is-target");
    void target.offsetWidth;
    target.classList.add("is-target");
    previousTargetRef.current = target;

    const cleanups: Array<() => void> = [];

    // Late web fonts can shift the layout under the target; re-align once
    // unless the reader has already started scrolling. Moving to another
    // anchor runs the cleanup first, so only the current target re-aligns.
    if (document.fonts.status !== "loaded") {
      let readerMoved = false;
      let cancelled = false;
      const markMoved = () => {
        readerMoved = true;
      };
      const events = ["wheel", "touchstart", "keydown", "pointerdown"] as const;
      events.forEach((name) => window.addEventListener(name, markMoved, { passive: true }));
      void document.fonts.ready.then(() => {
        if (!cancelled && !readerMoved) {
          target.scrollIntoView({ block: "start" });
        }
      });
      cleanups.push(() => {
        cancelled = true;
        events.forEach((name) => window.removeEventListener(name, markMoved));
      });
    }

    return () => cleanups.forEach((cleanup) => cleanup());
  }, [location.hash, location.key, navigationType]);
}
