import { gsap } from "gsap";
import { useRef } from "react";
import { Link } from "react-router";
import { APP_ROUTES } from "../../routing/routes";
import { useReveal } from "./useReveal";

/** The closing band: one line and the two actions over the hero's colour wash. */
export function LandingCta({ finderHref }: { finderHref: string }) {
  const rootRef = useRef<HTMLElement>(null);

  useReveal(rootRef, (root) => gsap.timeline({ defaults: { ease: "expo.out" } })
    .from(root.querySelector(".landing-cta-wash"), { scale: 0.8, autoAlpha: 0, duration: 1.4 })
    .from(root.querySelector("h2"), { y: 30, autoAlpha: 0, duration: 1 }, 0.1));

  return (
    <section aria-labelledby="landing-cta-title" className="landing-cta" ref={rootRef}>
      <div aria-hidden="true" className="landing-cta-wash" />
      <h2 id="landing-cta-title">Find the style your product needs.</h2>
      <div className="landing-hero-actions">
        <Link className="landing-button landing-button--primary" to={finderHref}>Start with the Finder</Link>
        <Link className="landing-button" to={APP_ROUTES.explorer}>Browse all styles</Link>
      </div>
    </section>
  );
}
