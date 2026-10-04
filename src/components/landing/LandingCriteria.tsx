import { Link } from "react-router";
import {
  CORE_EVALUATION_CRITERIA,
  METHODOLOGY_SECTION_IDS,
  getCriterionAnchorId,
} from "../../domain/research";
import { getMethodologyRoute } from "../../routing/routes";
import { FontAwesomeIcon } from "../icons/FontAwesomeIcon";
import { CRITERION_COPY } from "./landingContent";

export function LandingCriteria({ productContextCount }: { productContextCount: number }) {
  return (
    <section aria-labelledby="landing-criteria-title" className="landing-method landing-section" id="criteria">
      <header className="landing-section-heading">
        <p className="landing-eyebrow" data-reveal>Not just visual styles</p>
        <h2 data-reveal id="landing-criteria-title">Research every direction through six core criteria.</h2>
        <p data-reveal>
          The same criteria apply to every style. Each judgment carries written reasoning and a qualitative level,
          never a score, so visual appeal never becomes the only decision criterion.
        </p>
      </header>

      {/* role="list" keeps list semantics in Safari, which drops them for unstyled lists. */}
      <ol className="landing-criteria-grid" role="list">
        {CORE_EVALUATION_CRITERIA.map((criterion, index) => {
          const copy = CRITERION_COPY[criterion];

          return (
            <li className="landing-criterion" key={criterion}>
              <div aria-hidden="true" className="landing-criterion-meta">
                <span>{String(index + 1).padStart(2, "0")}</span>
                <FontAwesomeIcon name={copy.icon} size={24} />
              </div>
              <h3>
                <Link
                  className="landing-criterion-link"
                  to={getMethodologyRoute(getCriterionAnchorId(criterion))}
                >
                  {copy.label}
                </Link>
              </h3>
              <p>{copy.description}</p>
              <span aria-hidden="true" className="landing-criterion-more">
                Definition <FontAwesomeIcon name="arrow-right" size={12} />
              </span>
            </li>
          );
        })}
      </ol>

      <div className="landing-criteria-note">
        <FontAwesomeIcon name="compass" size={24} />
        <div>
          <h3>Product fit is judged in context</h3>
          <p>
            Fit is recorded separately for {productContextCount} product contexts, from SaaS products and dashboards to
            documentation and experimental experiences. A strong criterion never makes a style the right choice
            everywhere.
          </p>
        </div>
        <Link
          className="landing-text-action"
          to={getMethodologyRoute(METHODOLOGY_SECTION_IDS.productFitLevels)}
        >
          How product fit is judged <FontAwesomeIcon name="arrow-right" size={13} />
        </Link>
      </div>
    </section>
  );
}
