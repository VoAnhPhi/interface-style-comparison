import { Link } from "react-router";
import { FontAwesomeIcon } from "../icons/FontAwesomeIcon";
import { LevelBadge } from "./LevelBadge";
import type { CompareTeaser } from "./landingData";

export function LandingCompareTeaser({ teaser }: { teaser: CompareTeaser }) {
  const styleNames = teaser.columns.map(({ name }) => name).join(" and ");

  return (
    <section aria-labelledby="landing-compare-title" className="landing-compare landing-section" id="compare">
      <header className="landing-section-heading">
        <p className="landing-eyebrow" data-reveal>Compare directions</p>
        <h2 data-reveal id="landing-compare-title">See where a style performs, and where it asks for compromise.</h2>
        <p data-reveal>Compare the same six criteria side by side before committing to a visual language.</p>
      </header>

      <div className="landing-compare-layout">
        <div className="landing-compare-subjects">
          {teaser.columns.map((column) => (
            <figure key={column.id}>
              <img
                alt={`${column.name} comparison reference`}
                decoding="async"
                height={column.image.height}
                loading="lazy"
                src={column.image.src}
                width={column.image.width}
              />
              <figcaption>
                <strong>{column.name}</strong>
                <span>{column.caption}</span>
              </figcaption>
            </figure>
          ))}
          <span aria-hidden="true" className="landing-versus">vs</span>
        </div>

        <div className="landing-level-matrix">
          {/* ARIA table roles survive the stacked mobile layout, which a styled <table> would not in every browser. */}
          <div aria-label={`Core criteria levels: ${styleNames}`} role="table">
            <div role="rowgroup">
              <div className="landing-level-head" data-reveal role="row">
                <span role="columnheader">Core criterion</span>
                {teaser.columns.map((column) => (
                  <span key={column.id} role="columnheader">{column.name}</span>
                ))}
              </div>
            </div>
            <div role="rowgroup">
              {teaser.rows.map((row) => (
                <div className="landing-level-row" key={row.criterion} role="row">
                  <span className="landing-level-criterion" role="rowheader">
                    <FontAwesomeIcon name={row.icon} size={16} />
                    {row.label}
                  </span>
                  {row.levels.map((entry) => (
                    <span className="landing-level-cell" key={entry.styleId} role="cell">
                      <span aria-hidden="true" className="landing-level-owner">{entry.styleName}</span>
                      <LevelBadge level={entry.level} />
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
          <p className="landing-level-note" data-reveal>
            Levels are qualitative research judgments, never scores. Implementation complexity describes cost, not
            quality, and "Not evaluated" marks research that is still missing.
          </p>
          <Link className="landing-text-action" data-reveal to={teaser.href}>
            Open the full comparison for a {teaser.contextLabel} <FontAwesomeIcon name="arrow-right" size={13} />
          </Link>
        </div>
      </div>
    </section>
  );
}
