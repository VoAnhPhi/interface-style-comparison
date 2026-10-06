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
import { FontAwesomeIcon, type FontAwesomeIconName } from "../icons/FontAwesomeIcon";
import { formatStyleName } from "./compareLabels";
import { CompareSectionHeading } from "./CompareSectionHeading";

/** Characteristics shown on a card; the full list stays on the dossier. */
const TRAIT_LIMIT = 3;

/**
 * Maturity, readiness, and one research status. Each pill's icon carries the
 * pill's label for assistive technology, so no label text repeats on screen.
 * The status pill names a single state and links to its definition; both raw
 * statuses go into its accessible description.
 */
function PillLabel({ icon, label }: { icon: FontAwesomeIconName; label: string }) {
  return (
    <span aria-label={label} className="cmp-pill-icon" role="img">
      <FontAwesomeIcon name={icon} size={12} />
    </span>
  );
}

function GlancePills({ style }: { style: CompareStyleOverview }) {
  const statusDescriptionId = useId();
  const statusDescription = describeResearchStatus(style);
  const status = getResearchStatusLabel(style);

  return (
    <ul aria-label="Positioning" className="cmp-pill-row">
      <li className="cmp-pill">
        <PillLabel icon="clock-rotate-left" label="Maturity" />
        {MATURITY_LABELS[style.maturity]}
      </li>
      <li className="cmp-pill">
        <PillLabel icon="rocket" label="Production readiness" />
        {PRODUCTION_READINESS_LABELS[style.productionReadiness]}
      </li>
      <li>
        <Link
          aria-describedby={statusDescriptionId}
          className={`cmp-pill cmp-pill--status cmp-pill--${status}`}
          title={statusDescription}
          to={getMethodologyRoute(getContentStatusAnchorId(style.contentStatus))}
        >
          <PillLabel icon={status === "approved" ? "circle-check" : "hourglass-half"} label="Research status" />
          {RESEARCH_STATUS_LABELS[status]}
        </Link>
        <span hidden id={statusDescriptionId}>{statusDescription}</span>
      </li>
    </ul>
  );
}

/** Product fit for the chosen context is left to the matrix and the decision basis, where its reasons sit. */
type GlanceCardProps = {
  style: CompareStyleOverview;
  onRemove: (slug: string) => void;
  removeRefs: RefObject<Map<string, HTMLButtonElement>>;
};

function GlanceCard({ style, onRemove, removeRefs }: GlanceCardProps) {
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
