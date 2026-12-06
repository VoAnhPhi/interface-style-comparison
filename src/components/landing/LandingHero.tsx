import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { useRef } from "react";
import { Link } from "react-router";
import { APP_ROUTES } from "../../routing/routes";
import type { ShowcaseCard } from "./landingData";

gsap.registerPlugin(useGSAP);

const REDUCED = "(prefers-reduced-motion: reduce)";

type LandingHeroProps = {
  styleCount: number;
  criteriaCount: number;
  showcase: readonly ShowcaseCard[];
  finderHref: string;
};

/**
 * The hero: a centred head over a soft colour wash, two actions, then a row
 * of five style renderers, set in an arc, each opening its dossier.
 *
 * Motion (GSAP): on load the wash blooms, the head's words rise in turn and
 * the cards come up in a wave. While the arc is on screen, scrolling lifts
 * the outer cards faster than the middle one, so the arc opens up.
 * The cards are links, so like the buttons they only move, never fade: a focused one is never
 * transparent. Reduced motion: none of it.
 */
export function LandingHero({ styleCount, criteriaCount, showcase, finderHref }: LandingHeroProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const root = rootRef.current;
    if (!root || window.matchMedia(REDUCED).matches) return;

    gsap.timeline({ defaults: { ease: "expo.out" } })
      .from(".landing-wash", { scale: 0.85, autoAlpha: 0, duration: 1.6, ease: "power2.out" })
      .from(".landing-hero-word", { yPercent: 60, autoAlpha: 0, duration: 1, stagger: 0.045 }, 0.1)
      .from(".landing-hero-lede", { y: 16, autoAlpha: 0, duration: 0.9 }, 0.45)
      // clearProps: GSAP leaves "translate: none" inline, which would cancel the buttons' CSS hover lift.
      .from(".landing-hero-actions > *", { y: 16, duration: 0.9, stagger: 0.06, clearProps: "transform,translate" }, 0.55)
      .from(".landing-device", {
        y: 140,
        rotation: (index: number) => (index - 2) * 4,
        duration: 1.3,
        stagger: { each: 0.08, from: "center" },
      }, 0.5);

    // Scroll parallax: each card's lift grows with its distance from the middle.
    const cards = gsap.utils.toArray<HTMLElement>(".landing-device-photo", root);
    const setters = cards.map((card) => gsap.quickTo(card, "y", { duration: 0.6, ease: "power3.out" }));
    const arc = root.querySelector<HTMLElement>(".landing-arc");
    let frame = 0;
    const update = () => {
      frame = 0;
      if (!arc) return;
      const box = arc.getBoundingClientRect();
      const progress = gsap.utils.clamp(0, 1, 1 - box.bottom / (window.innerHeight + box.height));
      cards.forEach((_, index) => setters[index](-Math.abs(index - (cards.length - 1) / 2) * 70 * progress));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    update();

    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, { scope: rootRef });

  const title = "Choose an interface style with evidence, not taste.";

  return (
    <div className="landing-top" ref={rootRef}>
      <div aria-hidden="true" className="landing-wash" />
      <section aria-labelledby="landing-title" className="landing-hero">
      <div className="landing-hero-copy">
        <h1 aria-label={title} className="landing-hero-title" id="landing-title">
          {title.split(" ").map((word, index) => (
            <span aria-hidden="true" className="landing-hero-word" key={`${word}-${index}`}>{word} </span>
          ))}
        </h1>
        <p className="landing-hero-lede">
          {styleCount} UI styles, compared on the same screens and judged on {criteriaCount} criteria.
        </p>
        <div className="landing-hero-actions">
          <Link className="landing-button landing-button--primary" to={APP_ROUTES.explorer}>Explore the styles</Link>
          <Link className="landing-button" to={finderHref}>Find my style</Link>
        </div>
      </div>
      </section>

      <section aria-label="Five of the styles" className="landing-showcase">
      <figure className="landing-arc">
        <ul className="landing-devices">
          {showcase.map((card) => (
            <li className="landing-device" key={card.id}>
              <Link className="landing-device-link" to={card.href}>
                <span className="landing-device-photo">
                  <img alt="" height={card.height} src={card.src} width={card.width} />
                </span>
                <span className="landing-device-caption">
                  <span className="landing-device-name">{card.name}</span>
                  <span>{card.label}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <figcaption className="landing-arc-caption">
          Five of the {styleCount} styles, each drawn as its own working interface.
        </figcaption>
      </figure>
      </section>
    </div>
  );
}
