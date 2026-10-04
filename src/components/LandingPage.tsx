import { useRef, type MouseEvent } from "react";
import { Link } from "react-router";
import { evolutionDataset, normalizedResearchStyles, PRODUCT_TYPES } from "../domain/research";
import { APP_ROUTES } from "../routing/routes";
import { useDocumentTitle } from "../routing/useDocumentTitle";
import "../styles/landing.css";
import { FontAwesomeIcon } from "./icons/FontAwesomeIcon";
import { SkipLink } from "./SiteHeader";
import { LandingCompareTeaser } from "./landing/LandingCompareTeaser";
import { LandingCriteria } from "./landing/LandingCriteria";
import { LandingDirections } from "./landing/LandingDirections";
import { LandingHistory } from "./landing/LandingHistory";
import { STYLE_IMAGES } from "./landing/landingContent";
import {
  getCompareTeaser,
  getFeaturedDirections,
  getHistoryTeaser,
  getResearchIndex,
  getStyleName,
} from "./landing/landingData";
import { useLandingHashTarget } from "./landing/useLandingHashTarget";
import { useLandingMotion } from "./landing/useLandingMotion";

const researchIndex = getResearchIndex(normalizedResearchStyles);
const featuredDirections = getFeaturedDirections(normalizedResearchStyles);
const compareTeaser = getCompareTeaser(normalizedResearchStyles);
const historyTeaser = getHistoryTeaser(evolutionDataset.movements);
const heroSpecimens = {
  main: getStyleName(normalizedResearchStyles, "modern-saas", "Modern SaaS"),
  glass: getStyleName(normalizedResearchStyles, "glassmorphism", "Glassmorphism"),
  brutal: getStyleName(normalizedResearchStyles, "neo-brutalism", "Neo-brutalism"),
};

function isPlainLeftClick(event: MouseEvent) {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

export function LandingPage() {
  const rootRef = useRef<HTMLDivElement>(null);

  useDocumentTitle();
  // Motion first: the fragment scroll runs after the ScrollTriggers exist.
  useLandingMotion(rootRef);
  useLandingHashTarget(rootRef);

  const scrollToTop = (event: MouseEvent) => {
    if (isPlainLeftClick(event)) {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }
  };

  return (
    <div className="landing-page" id="top" ref={rootRef}>
      <header className="landing-nav">
        <SkipLink />
        <Link className="landing-brand" onClick={scrollToTop} to={APP_ROUTES.landing}>
          <span aria-hidden="true">UI</span>
          <strong>Interface Style Research</strong>
        </Link>
        <nav aria-label="Primary">
          <a href="#directions">Directions</a>
          <Link to={APP_ROUTES.compare}>Compare</Link>
          <Link to={APP_ROUTES.evolution}>Evolution</Link>
          <Link to={APP_ROUTES.methodology}>Methodology</Link>
        </nav>
        <Link className="landing-button is-compact" to={APP_ROUTES.explorer}>
          Explore Styles
        </Link>
      </header>

      <main id="main">
        <section aria-labelledby="landing-title" className="landing-hero">
          <div className="landing-hero-copy">
            <p className="landing-eyebrow">Interface style research</p>
            <h1 id="landing-title">
              <span className="landing-title-line is-ink">
                <span className="landing-title-text">Understand. Compare.</span>
              </span>{" "}
              <span className="landing-title-line">
                <span className="landing-title-text">Choose better UI directions.</span>
              </span>
            </h1>
            <p className="landing-hero-intro">
              A visual research system that compares interface styles across six core criteria and judges product fit
              in context, never as a universal winner.
            </p>
            <div className="landing-actions">
              <Link className="landing-button" to={APP_ROUTES.explorer}>
                Explore Styles <FontAwesomeIcon name="arrow-right" size={13} />
              </Link>
              <Link className="landing-button is-secondary" to={compareTeaser.href}>
                Compare Styles
              </Link>
            </div>
          </div>

          <div aria-label="Selected interface style references" className="landing-hero-specimens" role="group">
            <span aria-hidden="true" className="landing-hero-blob" data-depth="-8" />
            <figure className="landing-specimen-main" data-depth="12">
              <figcaption>
                <span>{heroSpecimens.main}</span>
                <small>Product system reference</small>
              </figcaption>
              <img
                alt={`${heroSpecimens.main} interface reference`}
                fetchPriority="high"
                height={STYLE_IMAGES["modern-saas"].height}
                src={STYLE_IMAGES["modern-saas"].src}
                width={STYLE_IMAGES["modern-saas"].width}
              />
            </figure>
            <figure className="landing-specimen-side is-glass" data-depth="-18">
              <img
                alt={`${heroSpecimens.glass} interface reference`}
                decoding="async"
                height={STYLE_IMAGES.glassmorphism.height}
                src={STYLE_IMAGES.glassmorphism.src}
                width={STYLE_IMAGES.glassmorphism.width}
              />
              <figcaption>{heroSpecimens.glass}</figcaption>
            </figure>
            <figure className="landing-specimen-side is-brutal" data-depth="24">
              <img
                alt={`${heroSpecimens.brutal} interface reference`}
                decoding="async"
                height={STYLE_IMAGES["neo-brutalism"].height}
                src={STYLE_IMAGES["neo-brutalism"].src}
                width={STYLE_IMAGES["neo-brutalism"].width}
              />
              <figcaption>{heroSpecimens.brutal}</figcaption>
            </figure>
          </div>
        </section>

        <aside aria-label="Research scope" className="landing-index">
          {researchIndex.map(({ label, value }) => (
            <div key={label}>
              <strong className="landing-count" data-count-to={value}>
                <span className="landing-count-final">{value}</span>
                <span aria-hidden="true" className="landing-count-live" />
              </strong>
              <span className="landing-index-label">{label}</span>
            </div>
          ))}
          <p>Built to support early product decisions, design critiques, and implementation planning.</p>
        </aside>

        <LandingDirections directions={featuredDirections} totalStyles={normalizedResearchStyles.length} />
        <LandingCriteria productContextCount={PRODUCT_TYPES.length} />
        <LandingCompareTeaser teaser={compareTeaser} />
        <LandingHistory history={historyTeaser} />

        <section aria-labelledby="landing-closing-title" className="landing-closing" id="about">
          <FontAwesomeIcon className="landing-closing-icon" name="flask" size={28} />
          <h2 id="landing-closing-title">Choose with evidence, not surface preference.</h2>
          <p>Open the research workspace to inspect tokens, patterns, examples, strengths, risks, and product fit.</p>
          <Link className="landing-button" to={APP_ROUTES.explorer}>
            Enter the research workspace <FontAwesomeIcon name="arrow-right" size={13} />
          </Link>
        </section>
      </main>

      <footer className="landing-footer">
        <div className="landing-brand">
          <span aria-hidden="true">UI</span>
          <strong>Interface Style Research</strong>
        </div>
        <p>A continuous study of interface directions and the decisions behind them.</p>
        <nav aria-label="Footer">
          <a href="#directions">Directions</a>
          <Link to={APP_ROUTES.compare}>Compare</Link>
          <Link to={APP_ROUTES.evolution}>Evolution</Link>
          <Link to={APP_ROUTES.methodology}>Methodology</Link>
          <a href="#top">Back to top</a>
        </nav>
      </footer>
    </div>
  );
}
