import { Link } from "react-router";
import {
  getProductContextAnchorId,
  getProductFitLevelAnchorId,
  PRODUCT_FIT_LEVEL_LABELS,
  PRODUCT_TYPE_LABELS,
  serializeCompareQuery,
  type ProductFit,
  type ProductFitLevel,
  type ResearchStyle,
} from "../../../domain/research";
import { getCompareRoute } from "../../../routing/routes";
import { ProductFitBadge } from "../../research/LevelBadges";
import { getOrderedFits } from "../detail/detailRecord";
import type { DetailControls } from "../../research/detail/useDetailParam";
import { DetailList, MethodologyLink } from "./dossierParts";
import { EvidenceTrail } from "./EvidenceTrail";
import { ReadAllLink, ReadAllRecord } from "../../research/detail/ReadAll";
import { LevelStrip, RiskNote } from "./LevelStrip";

/** Contexts where the record advises against the style as a full system: their risks stay on the page. */
const FLAGGED_FITS: ReadonlySet<ProductFitLevel> = new Set(["not-recommended", "low"]);

/** One context's full record, with the way to compare the style in that context. */
export function FitDetail({ controls, fit, researchStyle }: { controls: DetailControls; fit: ProductFit; researchStyle: ResearchStyle }) {
  const isNotEvaluated = fit.level === "not-evaluated";
  const contextName = PRODUCT_TYPE_LABELS[fit.productType];

  return (
    <div className="detail-record">
      <ProductFitBadge level={fit.level} />
      <p>{fit.reason}</p>
      <DetailList label="Strengths" values={fit.strengths} />
      <DetailList label="Risks" values={fit.risks} />
      <DetailList label="Conditions" values={fit.conditions} />
      <EvidenceTrail claimType={fit.claimType} controls={controls} evidence={fit.evidence} sources={researchStyle.sources} />
      <p className="dossier-row-links">
        <span>
          Context: <MethodologyLink anchorId={getProductContextAnchorId(fit.productType)}>{contextName}</MethodologyLink>
        </span>
        <span>
          Level:{" "}
          <MethodologyLink anchorId={getProductFitLevelAnchorId(fit.level)}>
            {PRODUCT_FIT_LEVEL_LABELS[fit.level]}
          </MethodologyLink>
        </span>
      </p>
      {isNotEvaluated ? null : (
        <Link
          className="normalized-related-cta"
          to={getCompareRoute(serializeCompareQuery({ styles: [researchStyle.id], context: fit.productType }))}
        >
          Compare in {contextName}
        </Link>
      )}
    </div>
  );
}

export function FitReadAll({ controls, researchStyle }: { controls: DetailControls; researchStyle: ResearchStyle }) {
  return getOrderedFits(researchStyle).map((fit) => (
    <article className="detail-record-item" key={fit.productType}>
      <h3>{PRODUCT_TYPE_LABELS[fit.productType]}</h3>
      <FitDetail controls={controls} fit={fit} researchStyle={researchStyle} />
    </article>
  ));
}

/**
 * The ten contexts on one strip, in the same order on every dossier. Where the
 * record advises against the style, its risks stay on the page; every reason
 * and the Compare link per context are in the panel. This strip also carries
 * what the old decision-guide rail showed.
 */
export function DossierProductFit({ controls, researchStyle }: { controls: DetailControls; researchStyle: ResearchStyle }) {
  const fits = getOrderedFits(researchStyle);

  return (
    <>
      <p className="dossier-section-lede">Fit depends on context, not rank.</p>
      <LevelStrip
        controls={controls}
        label="Product fit levels"
        rows={fits.map((fit) => {
          const isFlagged = FLAGGED_FITS.has(fit.level);

          return {
            ref: { kind: "fit", id: fit.productType },
            label: PRODUCT_TYPE_LABELS[fit.productType],
            value: <ProductFitBadge level={fit.level} />,
            note: isFlagged ? <RiskNote risks={fit.risks} /> : undefined,
            isFlagged,
            isMuted: fit.level === "not-evaluated",
          };
        })}
      />
      <p className="read-all-row">
        <ReadAllLink controls={controls} kind="fit">Read all {fits.length} reasons</ReadAllLink>
      </p>
      <ReadAllRecord label="Product fit reasons">
        <FitReadAll controls={controls} researchStyle={researchStyle} />
      </ReadAllRecord>
    </>
  );
}
