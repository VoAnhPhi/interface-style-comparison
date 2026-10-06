import { useRef, type MouseEvent } from "react";
import { Link } from "react-router";
import { normalizedResearchStyles } from "../domain/research";
import { APP_ROUTES } from "../routing/routes";
import { useDocumentTitle } from "../routing/useDocumentTitle";
import "../styles/landing.css";
import { SiteHeader } from "./SiteHeader";
import { LandingFacts } from "./landing/LandingFacts";
import { LandingHero } from "./landing/LandingHero";
import { LandingStyleStrip } from "./landing/LandingStyleStrip";
import { HERO_IMAGE } from "./landing/landingContent";
import { getResearchIndex, getStyleName, LANDING_COMPARE_HREF } from "./landing/landingData";
import { useLandingHashTarget } from "./landing/useLandingHashTarget";
import { getGalleryStyles } from "./research/galleryStyles";

const researchIndex = getResearchIndex(normalizedResearchStyles);
const galleryStyles = getGalleryStyles(normalizedResearchStyles);
const heroStyleName = getStyleName(normalizedResearchStyles, HERO_IMAGE.styleId, "Claymorphism");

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
    <div className="landing-page" id="top" ref={rootRef}>
      <SiteHeader className="landing-nav" onBrandClick={scrollToTop} position="static" />

      <main id="main">
        <LandingHero image={HERO_IMAGE} styleName={heroStyleName} />
        <LandingStyleStrip styles={galleryStyles} />
        <LandingFacts compareHref={LANDING_COMPARE_HREF} index={researchIndex} />
      </main>

      <footer className="landing-footer">
        <div className="landing-footer-brand">
          <span aria-hidden="true">UI</span>
          <strong>Interface Style Research</strong>
        </div>
        <nav aria-label="Footer">
          <a href="#directions">Styles</a>
          <Link to={APP_ROUTES.compare}>Compare</Link>
          <Link to={APP_ROUTES.evolution}>Evolution</Link>
          <Link to={APP_ROUTES.methodology}>Methodology</Link>
          <a href="#top">Back to top</a>
        </nav>
      </footer>
    </div>
  );
}
