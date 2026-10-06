import { useId } from "react";
import { Link } from "react-router";
import type { DesignStyle } from "../../../data/designStyles";
import {
  CLASSIFICATION_LABELS,
  describeResearchStatus,
  getContentStatusAnchorId,
  getResearchStatusLabel,
  MATURITY_LABELS,
  PRODUCT_TYPE_LABELS,
  PRODUCTION_READINESS_LABELS,
  RESEARCH_STATUS_LABELS,
  type ProductFitLevel,
  type ResearchStyle,
} from "../../../domain/research";
import { getMethodologyRoute } from "../../../routing/routes";
import { FontAwesomeIcon, type FontAwesomeIconName } from "../../icons/FontAwesomeIcon";
import { formatClassification } from "../types";
import { UnbrokenName } from "./dossierParts";

type FitGroup = {
  label: string;
  icon: FontAwesomeIconName;
  levels: ReadonlySet<ProductFitLevel>;
  tone: "positive" | "caution" | "negative";
};

/** Each group has its own glyph, so the fit never depends on color alone. */
const FIT_GROUPS: readonly FitGroup[] = [
  { label: "Best for", icon: "circle-check", levels: new Set(["excellent", "high"]), tone: "positive" },
  { label: "Selective", icon: "sliders", levels: new Set(["use-selectively"]), tone: "caution" },
  { label: "Avoid as full system", icon: "xmark", levels: new Set(["not-recommended", "low"]), tone: "negative" },
];

const MAX_CONTEXTS = 3;

function ResearchStatusPill({ researchStyle }: { researchStyle: ResearchStyle }) {
  const detailId = useId();
  const { review } = researchStyle;

  return (
    <>
      <Link
        aria-describedby={detailId}
        className="dossier-pill is-status"
        to={getMethodologyRoute(getContentStatusAnchorId(review.contentStatus))}
      >
        {RESEARCH_STATUS_LABELS[getResearchStatusLabel(review)]}
      </Link>
      <span className="visually-hidden" id={detailId}>{describeResearchStatus(review)}</span>
    </>
  );
}

function FitRows({ researchStyle }: { researchStyle: ResearchStyle }) {
  const isEvaluated = researchStyle.productFit.some(({ level }) => level !== "not-evaluated");

  if (!isEvaluated) {
    return <p className="dossier-glance-empty">Product fit not evaluated yet.</p>;
  }

  return (
    <dl className="dossier-glance-fit">
      {FIT_GROUPS.map((group) => {
        const contexts = researchStyle.productFit
          .filter(({ level }) => group.levels.has(level))
          .slice(0, MAX_CONTEXTS);

        return (
          <div className={`dossier-glance-fit-row is-${group.tone}`} key={group.label}>
            <dt>
              <FontAwesomeIcon name={group.icon} size={13} />
              {group.label}
            </dt>
            <dd>
              {contexts.length > 0 ? (
                contexts.map(({ productType }) => (
                  <span className="dossier-chip" key={productType}>
                    <UnbrokenName name={PRODUCT_TYPE_LABELS[productType]} />
                  </span>
                ))
              ) : (
                <span className="dossier-glance-none">None recorded</span>
              )}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}

/** The dossier in one screen: the summary, the record's status, and where the style fits. */
export function AtAGlance({ researchStyle, style }: { researchStyle?: ResearchStyle; style: DesignStyle }) {
  const classifications = researchStyle
    ? researchStyle.classifications.map((value) => CLASSIFICATION_LABELS[value])
    : [formatClassification(style)];

  return (
    <div className="dossier-glance">
      <p className="dossier-glance-lede">{style.summary}</p>
      <div className="dossier-glance-pills" aria-label="Research record status" role="group">
        {researchStyle ? (
          <>
            <ResearchStatusPill researchStyle={researchStyle} />
            <span className="dossier-pill">{MATURITY_LABELS[researchStyle.maturity]}</span>
            <span className="dossier-pill">{PRODUCTION_READINESS_LABELS[researchStyle.productionReadiness]}</span>
            <span className="dossier-pill">{researchStyle.eras.join(" / ")}</span>
          </>
        ) : null}
        {classifications.map((classification) => (
          <span className="dossier-pill" key={classification}>{classification}</span>
        ))}
      </div>
      {researchStyle ? <FitRows researchStyle={researchStyle} /> : null}
    </div>
  );
}
