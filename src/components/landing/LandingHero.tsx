import { Link } from "react-router";
import { APP_ROUTES } from "../../routing/routes";
import { FontAwesomeIcon } from "../icons/FontAwesomeIcon";
import type { HeroImage } from "./landingContent";

type LandingHeroProps = {
  image: HeroImage;
  /** Catalog name of the pictured style, shown as the exhibit caption. */
  styleName: string;
};

export function LandingHero({ image, styleName }: LandingHeroProps) {
  return (
    <section aria-labelledby="landing-title" className="landing-hero">
      <figure className="landing-hero-media">
        <img
          alt=""
          fetchPriority="high"
          height={image.height}
          src={image.src}
          width={image.width}
        />
        <figcaption className="landing-hero-caption">Pictured: {styleName}</figcaption>
      </figure>
      <div className="landing-hero-copy">
        <h1 id="landing-title">Interface styles, compared in context.</h1>
        <p className="landing-hero-lede">
          Visual research for choosing a UI style that fits the product you are building.
        </p>
        <Link className="landing-button" to={APP_ROUTES.explorer}>
          Explore styles <FontAwesomeIcon name="arrow-right" size={14} />
        </Link>
      </div>
    </section>
  );
}
