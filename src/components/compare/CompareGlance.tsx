import { useId, type Ref, type RefObject } from "react";
import { Link } from "react-router";
import {
  CLASSIFICATION_LABELS,
  describeResearchStatus,
  getContentStatusAnchorId,
  getResearchStatusLabel,
  MATURITY_LABELS,
  PRODUCTION_READINESS_LABELS,
  RESEARCH_STATUS_LABELS,
  type CompareResult,
  type CompareStyleOverview,
} from "../../domain/research";
import { getMethodologyRoute, getStyleRoute } from "../../routing/routes";
import { FontAwesomeIcon } from "../icons/FontAwesomeIcon";
import { ProductFitBadge } from "../research/LevelBadges";
import { formatStyleName } from "./compareLabels";
import { CompareSectionHeading } from "./CompareSectionHeading";

/** Characteristics shown on a card; the full list stays on the dossier. */
const TRAIT_LIMIT = 3;

/**
 * Maturity, readiness, and one research status. The status pill names a
 * single state and links to its definition; both raw statuses go into its
 * accessible description.
 */
function GlancePills({ style }: { style: CompareStyleOverview }) {
  const statusDescriptionId = useId();
  const statusDescription = describeResearchStatus(style);
  const status = getResearchStatusLabel(style);

  return (
    <ul aria-label="Positioning" className="cmp-pill-row">
      <li className="cmp-pill">
        <FontAwesomeIcon name="clock-rotate-left" size={12} />
        <span className="cmp-visually-hidden">Maturity: </span>
        {MATURITY_LABELS[style.maturity]}
      </li>
      <li className="cmp-pill">
        <FontAwesomeIcon name="rocket" size={12} />
        <span className="cmp-visually-hidden">Production readiness: </span>
        {PRODUCTION_READINESS_LABELS[style.productionReadiness]}
      </li>
      <li>
        <Link
          aria-describedby={statusDescriptionId}
          className={`cmp-pill cmp-pill--status cmp-pill--${status}`}
          title={statusDescription}
          to={getMethodologyRoute(getContentStatusAnchorId(style.contentStatus))}
        >
          <FontAwesomeIcon name={status === "approved" ? "circle-check" : "hourglass-half"} size={12} />
          <span className="cmp-visually-hidden">Research status: </span>
          {RESEARCH_STATUS_LABELS[status]}
        </Link>
        <span hidden id={statusDescriptionId}>{statusDescription}</span>
      </li>
    </ul>
  );
}

type GlanceCardProps = {
  style: CompareStyleOverview;
  /** Null in the general context, where product fit is not shown. */
  contextName: string | null;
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
          {style.characteristics.slice(0, TRAIT_LIMIT).map((trait) => <li key={trait}>{trait}</li>)}
        </ul>
      ) : null}
      <GlancePills style={style} />
      {contextName && fit ? (
        <div className="cmp-glance-fit">
          <span className="cmp-micro-label">Fit for {contextName}</span>
          <ProductFitBadge level={fit.level} />
        </div>
      ) : null}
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
        description="Positioning, not a verdict."
        headingRef={headingRef}
        id="cmp-glance-title"
        kicker="Positioning"
        title="At a glance"
      />
      <ul className="cmp-columns" data-count={comparison.styles.length}>
        {comparison.styles.map((style) => (
          <li key={style.id}>
            <GlanceCard
              contextName={comparison.focus ? comparison.contextName : null}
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
