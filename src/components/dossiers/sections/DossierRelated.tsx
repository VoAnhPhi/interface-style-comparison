import { Link } from "react-router";
import {
  normalizedResearchStyles,
  RELATIONSHIP_TYPE_LABELS,
  serializeCompareQuery,
  type ResearchStyle,
} from "../../../domain/research";
import { getCompareRoute, getStyleRoute } from "../../../routing/routes";
import { FontAwesomeIcon } from "../../icons/FontAwesomeIcon";
import { Disclosure } from "../../research/Disclosure";
import { EvidenceTrail } from "./EvidenceTrail";

/** Each related direction in one line with its two next steps; the explanation opens below. */
export function DossierRelated({ researchStyle }: { researchStyle: ResearchStyle }) {
  const relationships = researchStyle.relationships.filter(
    ({ sourceStyleId }) => sourceStyleId === researchStyle.id,
  );

  if (relationships.length === 0) {
    return <p className="dossier-section-lede">No reviewed related direction is recorded for this style yet.</p>;
  }

  return (
    <div className="dossier-rows">
      {relationships.map((relationship) => {
        const target = normalizedResearchStyles.find(({ id }) => id === relationship.targetStyleId);
        if (!target) return null;

        return (
          <article className="dossier-related" key={relationship.id}>
            <div className="dossier-related-head">
              <p className="dossier-related-title">
                <span className="dossier-chip">{RELATIONSHIP_TYPE_LABELS[relationship.type]}</span>
                <FontAwesomeIcon className="dossier-related-arrow" name="arrow-right" size={12} />
                <strong>{target.name}</strong>
              </p>
              <div className="dossier-related-actions">
                <Link aria-label={`Dossier for ${target.name}`} className="normalized-related-cta" to={getStyleRoute(target.slug)}>
                  Dossier
                </Link>
                <Link
                  aria-label={`Compare with ${target.name}`}
                  className="normalized-related-cta"
                  to={getCompareRoute(
                    serializeCompareQuery({ styles: [researchStyle.id, target.id], context: "general" }),
                  )}
                >
                  Compare
                </Link>
              </div>
            </div>
            <Disclosure
              className="dossier-row dossier-row-inline"
              memoryKey={`${researchStyle.id}:related:${relationship.id}`}
              summary={<span className="dossier-row-label">Why they relate</span>}
            >
              <p>{relationship.explanation}</p>
              <EvidenceTrail
                claimType={relationship.claimType}
                evidence={relationship.sourceIds}
                sources={researchStyle.sources}
              />
            </Disclosure>
          </article>
        );
      })}
    </div>
  );
}
