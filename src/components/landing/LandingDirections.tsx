import { Link } from "react-router";
import { APP_ROUTES } from "../../routing/routes";
import { FontAwesomeIcon } from "../icons/FontAwesomeIcon";
import type { LandingDirection } from "./landingData";

type LandingDirectionsProps = {
  directions: readonly LandingDirection[];
  totalStyles: number;
};

export function LandingDirections({ directions, totalStyles }: LandingDirectionsProps) {
  return (
    <section aria-labelledby="landing-directions-title" className="landing-directions landing-section" id="directions">
      <header className="landing-section-heading">
        <p className="landing-eyebrow" data-reveal>Style catalog</p>
        <h2 data-reveal id="landing-directions-title">Explore interface directions as complete systems.</h2>
        <p data-reveal>
          Each dossier connects visual principles to tokens, interaction patterns, accessibility, and product fit.
        </p>
      </header>

      <div className="landing-direction-grid">
        {directions.map((direction) => (
          <article className={`landing-direction-card is-${direction.id}`} key={direction.id}>
            <img
              alt={`${direction.name} interface research reference`}
              decoding="async"
              height={direction.image.height}
              loading="lazy"
              src={direction.image.src}
              width={direction.image.width}
            />
            <div>
              <small>{direction.label}</small>
              <h3>{direction.name}</h3>
              <p>{direction.summary}</p>
              <Link className="landing-card-link" to={direction.href}>
                <span>
                  Open<span className="landing-visually-hidden"> {direction.name}</span> dossier
                </span>
                <FontAwesomeIcon name="arrow-right" size={13} />
              </Link>
            </div>
          </article>
        ))}
      </div>

      <Link className="landing-text-action" data-reveal to={APP_ROUTES.explorer}>
        Explore all {totalStyles} directions <FontAwesomeIcon name="arrow-right" size={13} />
      </Link>
    </section>
  );
}
