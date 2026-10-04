// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MemoryRouter } from "react-router";
import { afterAll, afterEach, describe, expect, it, vi } from "vitest";
import { LandingPage } from "../LandingPage";

/**
 * ScrollTrigger reads `matchMedia` when the motion module registers it at
 * import time, so the stub is installed before the imports run. Only the
 * reduced-motion queries ever match.
 */
const motionPreference = vi.hoisted(() => {
  const preference = { reduce: true };

  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    writable: true,
    value: (query: string) => ({
      matches: query.includes("prefers-reduced-motion: reduce")
        ? preference.reduce
        : query.includes("prefers-reduced-motion: no-preference") && !preference.reduce,
      media: query,
      onchange: null,
      addListener: () => undefined,
      removeListener: () => undefined,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      dispatchEvent: () => false,
    }),
  });

  return preference;
});

/** Containers the landing reveals on scroll. */
const REVEAL_TARGETS = [
  "[data-reveal]",
  ".landing-direction-card",
  ".landing-criterion",
  ".landing-criteria-note",
  ".landing-compare-subjects figure",
  ".landing-level-row",
  ".landing-timeline-list > li",
] as const;

/** Inline properties GSAP writes for a start state or an animation. */
const MOTION_PROPERTIES = ["opacity", "transform", "translate", "rotate", "scale", "visibility", "will-change"] as const;

function renderLanding() {
  return render(
    <MemoryRouter>
      <LandingPage />
    </MemoryRouter>,
  );
}

function revealTargets(): HTMLElement[] {
  return REVEAL_TARGETS.flatMap((selector) => Array.from(document.querySelectorAll<HTMLElement>(selector)));
}

/** Every element of the landing that carries an inline motion property, with that property. */
function inlineMotionStyles(): string[] {
  return Array.from(document.querySelectorAll<HTMLElement>(".landing-page, .landing-page *")).flatMap((element) =>
    MOTION_PROPERTIES.filter((property) => element.style.getPropertyValue(property) !== "").map(
      (property) => `${element.tagName.toLowerCase()}.${element.className} ${property}`,
    ),
  );
}

afterEach(() => {
  cleanup();
  motionPreference.reduce = true;
});

afterAll(() => {
  Reflect.deleteProperty(window, "matchMedia");
});

describe("useLandingMotion", () => {
  it("leaves every reveal target in its final state when the reader prefers reduced motion", () => {
    renderLanding();

    for (const selector of REVEAL_TARGETS) {
      expect(document.querySelectorAll(selector).length, selector).toBeGreaterThan(0);
    }
    expect(inlineMotionStyles()).toEqual([]);
    for (const counter of document.querySelectorAll(".landing-count-live")) {
      expect(counter.textContent).toBe("");
    }
  });

  it("creates no ScrollTrigger when the reader prefers reduced motion", () => {
    renderLanding();

    expect(ScrollTrigger.getAll().length).toBe(0);
  });

  // One render with motion allowed: it proves the stubs and selectors above can see motion,
  // and jsdom's getComputedStyle makes it the slowest render here, hence the longer timeout.
  it(
    "hides reveal targets before the first paint while motion is allowed and kills every ScrollTrigger on unmount",
    { timeout: 20_000 },
    () => {
      motionPreference.reduce = false;
      const { unmount } = renderLanding();

      const targets = revealTargets();
      expect(targets.length).toBeGreaterThan(0);
      expect(targets.filter((target) => target.style.opacity !== "0")).toEqual([]);
      expect(ScrollTrigger.getAll().length).toBeGreaterThan(0);

      unmount();

      expect(ScrollTrigger.getAll().length).toBe(0);
    },
  );
});
