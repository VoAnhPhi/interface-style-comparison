import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { useRef, type SyntheticEvent } from "react";

gsap.registerPlugin(useGSAP);

const QUESTIONS = [
  {
    q: "What counts as a UI style here?",
    a: "A recognisable visual direction, such as Glassmorphism or Neo-brutalism, described by its visual DNA, its history and the products it suits.",
  },
  {
    q: "Does the library pick a winner?",
    a: "No. Compare shows trade-offs, never a winner, and the Finder explains why each direction fits your product or does not.",
  },
  {
    q: "Where do the judgements come from?",
    a: "Each one names its level, its reason and the sources behind it. The Methodology page explains how they are made.",
  },
  {
    q: "Can I use it for a real product?",
    a: "Yes. The Finder takes your product type, how people use it, your priorities and your constraints, then explains the directions that fit.",
  },
];

/** Common questions as native disclosures; an opened answer slides in (GSAP, not under reduced motion). */
export function LandingFaq() {
  const rootRef = useRef<HTMLElement>(null);
  const { contextSafe } = useGSAP({ scope: rootRef });

  const onToggle = contextSafe((event: SyntheticEvent<HTMLDetailsElement>) => {
    const details = event.currentTarget;
    if (!details.open || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.from(details.querySelector("p"), { y: -8, autoAlpha: 0, duration: 0.45, ease: "power2.out" });
  });

  return (
    <section aria-labelledby="landing-faq-title" className="landing-section landing-faq-section" ref={rootRef}>
      <div className="landing-faq-head">
        <h2 id="landing-faq-title">Questions, answered</h2>
        <p>What the library is, and what it is not.</p>
      </div>
      <div className="landing-faq">
        {QUESTIONS.map(({ q, a }) => (
          <details className="landing-faq-item" key={q} onToggle={onToggle}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
