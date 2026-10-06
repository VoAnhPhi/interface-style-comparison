import type { Ref, RefObject } from "react";
import { Link } from "react-router";
import {
  CLASSIFICATION_LABELS,
  CONTENT_STATUS_LABELS,
  getContentStatusAnchorId,
  MATURITY_LABELS,
  PRODUCTION_READINESS_LABELS,
  REVIEW_STATUS_LABELS,
  type CompareResult,
  type CompareStyleOverview,
} from "../../domain/research";
import { getMethodologyRoute, getStyleRoute } from "../../routing/routes";
import { FontAwesomeIcon } from "../icons/FontAwesomeIcon";
import { ProductFitBadge } from "../research/LevelBadges";
import { formatStyleName } from "./compareLabels";
import { CompareSectionHeading } from "./CompareSectionHeading";

type GlanceCardProps = {
  style: CompareStyleOverview;
  contextName: string;
  onRemove: (slug: string) => void;
  removeRefs: RefObject<Map<string, HTMLButtonElement>>;
};

function GlanceCard({ style, contextName, onRemove, removeRefs }: GlanceCardProps) {
  const fit = style.contextFit;

  return (
    <article className="cmp-card cmp-glance-card">
      <div className="cmp-glance-top">
        <ul aria-label="Classification" className="cmp-chip-list">
          {style.classifications.map((classification) => (
            <li className="cmp-chip" key={classification}>{CLASSIFICATION_LABELS[classification]}</li>
          ))}
        </ul>
        <button
          aria-label={`Remove ${style.name} from the comparison`}
          className="cmp-icon-button"
          onClick={() => onRemove(style.slug)}
          ref={(node) => {
            if (!node) return undefined;
            removeRefs.current.set(style.slug, node);
            return () => {
              removeRefs.current.delete(style.slug);
            };
          }}
          title="Remove from comparison"
          type="button"
        >
          <FontAwesomeIcon name="xmark" size={16} />
        </button>
      </div>
      <h3 className="cmp-glance-name">{formatStyleName(style.name)}</h3>
      <p className="cmp-glance-summary">{style.summary}</p>
      {style.characteristics.length > 0 ? (
        <ul aria-label="Characteristics" className="cmp-trait-list">
          {style.characteristics.slice(0, 5).map((trait) => <li key={trait}>{trait}</li>)}
        </ul>
      ) : null}
      <dl className="cmp-facts">
        <div>
          <dt>Maturity</dt>
          <dd>{MATURITY_LABELS[style.maturity]}</dd>
        </div>
        <div>
          <dt>Production readiness</dt>
          <dd>{PRODUCTION_READINESS_LABELS[style.productionReadiness]}</dd>
        </div>
        <div>
          <dt>Research status</dt>
          <dd className="cmp-status">
            <span>
              <span className="cmp-status-key">Content:</span>{" "}
              <Link className="cmp-status-link" to={getMethodologyRoute(getContentStatusAnchorId(style.contentStatus))}>
                {CONTENT_STATUS_LABELS[style.contentStatus]}
              </Link>
            </span>
            <span>
              <span className="cmp-status-key">Review:</span>{" "}
              <Link className="cmp-status-link" to={getMethodologyRoute(getContentStatusAnchorId(style.reviewStatus))}>
                {REVIEW_STATUS_LABELS[style.reviewStatus]}
              </Link>
            </span>
          </dd>
        </div>
      </dl>
      <div className="cmp-glance-fit">
        <span className="cmp-micro-label">Fit for {contextName === "General" ? "a product context" : contextName}</span>
        {fit ? (
          <>
            <ProductFitBadge level={fit.level} />
            <p>{fit.isMissing ? "This research section is still being reviewed." : fit.reason}</p>
          </>
        ) : (
          <p>Choose a product context above to see product fit.</p>
        )}
      </div>
      <Link className="cmp-text-link cmp-glance-link" to={getStyleRoute(style.slug)}>
        Open dossier
        <span className="cmp-visually-hidden">: {style.name}</span>
        <FontAwesomeIcon name="arrow-right" size={14} />
      </Link>
    </article>
  );
}

type CompareGlanceProps = {
  comparison: CompareResult;
  onRemove: (slug: string) => void;
  headingRef: Ref<HTMLHeadingElement>;
  /** Remove buttons by style slug, so focus can stay in the results after a removal. */
  removeRefs: RefObject<Map<string, HTMLButtonElement>>;
};

export function CompareGlance({ comparison, onRemove, headingRef, removeRefs }: CompareGlanceProps) {
  return (
    <section aria-labelledby="cmp-glance-title" className="cmp-section" id="at-a-glance">
      <CompareSectionHeading
        description="Positioning, not a verdict: what each direction is, how mature it is, and how settled its research is."
        headingRef={headingRef}
        id="cmp-glance-title"
        kicker="Positioning"
        title="At a glance"
      />
      <ul className="cmp-columns" data-count={comparison.styles.length}>
        {comparison.styles.map((style) => (
          <li key={style.id}>
            <GlanceCard
              contextName={comparison.contextName}
              onRemove={onRemove}
              removeRefs={removeRefs}
              style={style}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
