import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { useRef, type CSSProperties, type ReactNode } from "react";
import { Link } from "react-router";
import { evolutionDataset, PRODUCT_FIT_LEVEL_LABELS, type ResearchStyle } from "../../domain/research";
import { APP_ROUTES } from "../../routing/routes";
import { getFeatureData } from "./landingData";

gsap.registerPlugin(useGSAP);

const REDUCED = "(prefers-reduced-motion: reduce)";

type LandingFeaturesProps = { styles: readonly ResearchStyle[]; finderHref: string; compareHref: string };

type ToolRowProps = {
  index: number;
  title: string;
  line: string;
  to: string;
  action: string;
  children: ReactNode;
};

/**
 * One tool as a wide row: the words on one side, the tool drawn large on the
 * other; even rows swap sides. The drawing is a picture of the tool, so it is
 * hidden from assistive technology; the row's link opens the real one.
 */
function ToolRow({ index, title, line, to, action, children }: ToolRowProps) {
  return (
    <li className={index % 2 ? "landing-tool landing-tool--flip" : "landing-tool"}>
      <div className="landing-tool-text">
        <span className="landing-tool-index">{String(index + 1).padStart(2, "0")}</span>
        <h3>{title}</h3>
        <p>{line}</p>
        <Link className="landing-text-link" to={to}>{action}</Link>
      </div>
      <div aria-hidden="true" className="landing-tool-stage">
        <div className="landing-tool-window">{children}</div>
      </div>
    </li>
  );
}

/**
 * What the library does, as four wide zigzag rows: the Finder, Compare,
 * Evolution and Methodology, each drawn large from the real records. It
 * keeps the shareable #directions anchor.
 *
 * Motion (GSAP): as each row comes into view its drawing slides in from its
 * own side and settles, then its bars grow and its rows step in. The words
 * only rise, never fade, because each row ends with a link. Reduced motion:
 * none of it.
 */
export function LandingFeatures({ styles, finderHref, compareHref }: LandingFeaturesProps) {
  const rootRef = useRef<HTMLElement>(null);
  const data = getFeatureData(styles, evolutionDataset, new Date().getFullYear());

  useGSAP((_context, contextSafe) => {
    const root = rootRef.current;
    if (!root || !contextSafe || window.matchMedia(REDUCED).matches) return;

    const timelines = new Map<Element, gsap.core.Timeline>();
    gsap.utils.toArray<HTMLElement>(".landing-tool", root).forEach((row) => {
      if (row.getBoundingClientRect().bottom < 0) return;
      const flip = row.classList.contains("landing-tool--flip");
      const timeline = gsap.timeline({ paused: true, defaults: { ease: "expo.out" } })
        .from(row.querySelector(".landing-tool-window"), { x: flip ? -80 : 80, rotation: flip ? -2 : 2, autoAlpha: 0, duration: 1.2 })
        .from(row.querySelector(".landing-tool-text"), { y: 32, duration: 1 }, 0);
      // Each drawing has bars, steps, or both; only the parts it has are animated.
      const bars = row.querySelectorAll(".big-bar-fill, .big-span");
      const steps = row.querySelectorAll(".big-step");
      if (bars.length) timeline.from(bars, { scaleX: 0, duration: 1, stagger: 0.04, transformOrigin: "left center" }, 0.35);
      if (steps.length) timeline.from(steps, { y: 14, autoAlpha: 0, duration: 0.6, stagger: 0.07 }, 0.35);
      timelines.set(row, timeline);
    });

    const play = contextSafe((row: Element) => timelines.get(row)?.play());
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        play(entry.target);
      });
    }, { threshold: 0.25 });
    timelines.forEach((_, row) => observer.observe(row));
    return () => observer.disconnect();
  }, { scope: rootRef });

  return (
    <section aria-labelledby="landing-features-title" className="landing-section" id="directions" ref={rootRef}>
      <div className="landing-section-head">
        <h2 id="landing-features-title">Four ways to put the research to work</h2>
      </div>
      <ol className="landing-tools">
        <ToolRow
          action="Open the Finder"
          index={0}
          line="Describe your product and get directions, each one explained."
          title="Find a direction"
          to={finderHref}
        >
          <div className="big-finder">
            <div className="big-panel">
              <span className="big-label">What are you building?</span>
              <span className="big-select">{data.finder.product}</span>
              <span className="big-label">How will people use it?</span>
              <span className="big-chips">
                {data.finder.usage.map((usage) => <span className="big-chip" key={usage}>{usage}</span>)}
              </span>
              <span className="big-button">Show directions</span>
            </div>
            <div className="big-panel">
              <span className="big-heading">Directions for {data.finder.product}</span>
              {data.finder.fits.map((fit) => (
                <span className="big-fit big-step" key={fit.styleId}>
                  <img alt="" height={fit.image.height} loading="lazy" src={fit.image.src} width={fit.image.width} />
                  <span className="big-fit-body">
                    <span className="big-fit-top">
                      <span className="big-fit-name">{fit.name}</span>
                      <span className="big-tag">{PRODUCT_FIT_LEVEL_LABELS[fit.level]}</span>
                    </span>
                  </span>
                </span>
              ))}
            </div>
          </div>
        </ToolRow>

        <ToolRow
          action="Open Compare"
          index={1}
          line="Two or three styles, one product context. Trade-offs, never a winner."
          title="Compare side by side"
          to={compareHref}
        >
          <div className="big-compare">
            <div className="big-compare-head">
              <span />
              {data.compare.styles.map((style) => (
                <span className="big-compare-style" key={style.id}>
                  <img alt="" height={style.image.height} loading="lazy" src={style.image.src} width={style.image.width} />
                  <span className="big-heading">{style.name}</span>
                </span>
              ))}
            </div>
            {data.compare.rows.map((row) => (
              <div className="big-compare-row" key={row.criterion}>
                <span className="big-label">{row.criterion}</span>
                {row.levels.map((level, index) => (
                  <span className="big-level" key={index}>
                    <span className="big-bar">
                      <span className="big-bar-fill" style={{ "--steps": level.steps } as CSSProperties} />
                    </span>
                    <span className="big-muted">{level.label}</span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </ToolRow>

        <ToolRow
          action="Trace the history"
          index={2}
          line="Follow how one look led to the next, dated from the sources."
          title="See where each look came from"
          to={APP_ROUTES.evolution}
        >
          <div className="big-evolution">
            {data.evolution.movements.map((movement) => (
              <div className="big-movement" key={movement.id}>
                <span className="big-label">{movement.name}</span>
                <span className="big-track">
                  <span
                    className={movement.open ? "big-span big-span--open" : "big-span"}
                    style={{ "--from": `${movement.from}%`, "--to": `${movement.to}%` } as CSSProperties}
                  />
                </span>
                <span className="big-muted big-period">{movement.label}</span>
              </div>
            ))}
            <div className="big-axis">
              {data.evolution.ticks.map((tick) => (
                <span className="big-tick" key={tick.year} style={{ "--at": `${tick.at}%` } as CSSProperties}>{tick.year}</span>
              ))}
            </div>
          </div>
        </ToolRow>

        <ToolRow
          action="Read the method"
          index={3}
          line="Every judgement names its level, its reason and the sources behind it."
          title="See why, not just what"
          to={APP_ROUTES.methodology}
        >
          <div className="big-judgement">
            <div className="big-judgement-head">
              <span className="big-judgement-title">
                <span className="big-muted">{data.judgement.style}</span>
                <span className="big-title">{data.judgement.criterion}</span>
              </span>
              <span className={data.judgement.flagged ? "big-tag big-tag--care" : "big-tag"}>{data.judgement.level}</span>
            </div>
            <p className="big-reason">{data.judgement.reason}</p>
            <span className="big-label">Sources, {data.judgement.sourceCount} in all</span>
            <ul className="big-sources">
              {data.judgement.sources.map((source) => (
                <li className="big-step" key={source.id}>
                  <span className="big-fit-name">{source.title}</span>
                  <span className="big-muted">{source.publisher}</span>
                </li>
              ))}
            </ul>
          </div>
        </ToolRow>
      </ol>
    </section>
  );
}
