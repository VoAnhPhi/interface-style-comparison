import { Link } from "react-router";
import {
  getProductContextAnchorId,
  getProductFitLevelAnchorId,
  PRODUCT_FIT_LEVEL_LABELS,
  PRODUCT_TYPE_LABELS,
  PRODUCT_TYPES,
  serializeCompareQuery,
  type ProductFit,
  type ResearchStyle,
} from "../../../domain/research";
import { getCompareRoute } from "../../../routing/routes";
import { Disclosure, DisclosureGroup } from "../../research/Disclosure";
import { ProductFitBadge } from "../../research/LevelBadges";
import { DetailList, MethodologyLink } from "./dossierParts";
import { EvidenceTrail } from "./EvidenceTrail";

/** Contexts in the canonical order, so a context sits in the same row on every dossier. */
function getOrderedFits(researchStyle: ResearchStyle): ProductFit[] {
  const order = new Map<string, number>(PRODUCT_TYPES.map((productType, index) => [productType, index]));

  return [...researchStyle.productFit].sort(
    (first, second) => (order.get(first.productType) ?? order.size) - (order.get(second.productType) ?? order.size),
  );
}

function ProductFitRow({ fit, researchStyle }: { fit: ProductFit; researchStyle: ResearchStyle }) {
  const isNotEvaluated = fit.level === "not-evaluated";
  const contextName = PRODUCT_TYPE_LABELS[fit.productType];

  return (
    <Disclosure
      className={`dossier-row${isNotEvaluated ? " is-not-evaluated" : ""}`}
      memoryKey={`${researchStyle.id}:product-fit:${fit.productType}`}
      summary={
        <>
          <span className="dossier-row-label">{contextName}</span>
          <ProductFitBadge level={fit.level} />
        </>
      }
    >
      <p>{fit.reason}</p>
      <DetailList label="Strengths" values={fit.strengths} />
      <DetailList label="Risks" values={fit.risks} />
      <DetailList label="Conditions" values={fit.conditions} />
      <EvidenceTrail claimType={fit.claimType} evidence={fit.evidence} sources={researchStyle.sources} />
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
          Compare in {contextName} <span aria-hidden="true">→</span>
        </Link>
      )}
    </Disclosure>
  );
}

/** A fit ladder across the ten contexts: badges first, the reasoning one press away. */
export function DossierProductFit({ groupId, researchStyle }: { groupId: string; researchStyle: ResearchStyle }) {
  return (
    <>
      <p className="dossier-section-lede">Fit depends on context, not rank.</p>
      <DisclosureGroup className="dossier-rows" id={groupId}>
        {getOrderedFits(researchStyle).map((fit) => (
          <ProductFitRow fit={fit} key={fit.productType} researchStyle={researchStyle} />
        ))}
      </DisclosureGroup>
    </>
  );
}
