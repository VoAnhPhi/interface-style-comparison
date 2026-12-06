import { useRef, type MouseEvent } from "react";
import { Link } from "react-router";
import { normalizedResearchStyles } from "../domain/research";
import { APP_ROUTES, getStyleRoute } from "../routing/routes";
import { useDocumentTitle } from "../routing/useDocumentTitle";
import "../styles/landing.css";
import { SiteHeader } from "./SiteHeader";
import { LandingCta } from "./landing/LandingCta";
import { LandingFaq } from "./landing/LandingFaq";
import { LandingFeatures } from "./landing/LandingFeatures";
import { LandingHero } from "./landing/LandingHero";
import { getFinderHref, getResearchCounts, getShowcase, LANDING_COMPARE_HREF } from "./landing/landingData";
import { useLandingHashTarget } from "./landing/useLandingHashTarget";

const counts = getResearchCounts(normalizedResearchStyles);
const FINDER_HREF = getFinderHref("saas-product");
const showcase = getShowcase(normalizedResearchStyles);

/** Styles linked from the footer: the first five in catalog order. */
const FOOTER_STYLES = normalizedResearchStyles.slice(0, 5);

function isPlainLeftClick(event: MouseEvent) {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

export function LandingPage() {
  const rootRef = useRef<HTMLDivElement>(null);

  useDocumentTitle();
  useLandingHashTarget(rootRef);

  const scrollToTop = (event: MouseEvent) => {
    if (isPlainLeftClick(event)) {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }
  };

  return (
    <div className="landing-page" data-theme="landing" id="top" ref={rootRef}>
      <SiteHeader
        className="landing-nav"
        onBrandClick={scrollToTop}
        position="static"
      />

      <main id="main">
        <LandingHero
          criteriaCount={counts.criteria}
          finderHref={FINDER_HREF}
          showcase={showcase}
          styleCount={counts.styles}
        />
        <LandingFeatures compareHref={LANDING_COMPARE_HREF} finderHref={FINDER_HREF} styles={normalizedResearchStyles} />
        <LandingFaq />
        <LandingCta finderHref={FINDER_HREF} />
      </main>

      <footer className="landing-footer">
        <div className="landing-footer-top">
          <div className="landing-footer-brand">
            <Link className="landing-footer-mark" onClick={scrollToTop} to={APP_ROUTES.landing}>
              <span aria-hidden="true">UI</span>
              <strong>Interface Style Research</strong>
            </Link>
            <p>A research library for people who love interface design and want their choices to hold up.</p>
          </div>
          <nav aria-label="Footer" className="landing-footer-columns">
            <div>
              <h2>Explore</h2>
              <ul>
                <li><Link to={APP_ROUTES.explorer}>All styles</Link></li>
                <li><Link to={FINDER_HREF}>Finder</Link></li>
                <li><Link to={LANDING_COMPARE_HREF}>Compare</Link></li>
              </ul>
            </div>
            <div>
              <h2>Research</h2>
              <ul>
                <li><Link to={APP_ROUTES.evolution}>Evolution</Link></li>
                <li><Link to={APP_ROUTES.methodology}>Methodology</Link></li>
                <li><a href="#directions">How it works</a></li>
              </ul>
            </div>
            <div>
              <h2>Styles</h2>
              <ul>
                {FOOTER_STYLES.map((style) => (
                  <li key={style.id}><Link to={getStyleRoute(style.slug)}>{style.name}</Link></li>
                ))}
              </ul>
            </div>
          </nav>
        </div>
        <div className="landing-footer-bottom">
          <p>&copy; {new Date().getFullYear()} Interface Style Research</p>
          <a className="landing-back" href="#top">Back to top</a>
        </div>
      </footer>
    </div>
  );
}
