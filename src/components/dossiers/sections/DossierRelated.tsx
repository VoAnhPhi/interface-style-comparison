import { Link } from "react-router";
import {
  normalizedResearchStyles,
  RELATIONSHIP_TYPE_LABELS,
  serializeCompareQuery,
  type ResearchStyle,
  type StyleRelationship,
} from "../../../domain/research";
import { getCompareRoute, getStyleRoute } from "../../../routing/routes";
import { FontAwesomeIcon } from "../../icons/FontAwesomeIcon";
import { DetailLink } from "../../research/detail/DetailPanel";
import { getOutgoingRelationships, getRelationshipTitle } from "../detail/detailRecord";
import type { DetailControls } from "../../research/detail/useDetailParam";
import { EvidenceTrail } from "./EvidenceTrail";
import { ReadAllRecord } from "../../research/detail/ReadAll";

/** Why two directions relate, with the evidence for it. */
export function RelationDetail({ controls, relationship, researchStyle }: { controls: DetailControls; relationship: StyleRelationship; researchStyle: ResearchStyle }) {
  return (
    <div className="detail-record">
      <p>{relationship.explanation}</p>
      <EvidenceTrail claimType={relationship.claimType} controls={controls} evidence={relationship.sourceIds} sources={researchStyle.sources} />
    </div>
  );
}

export function RelationReadAll({ controls, researchStyle }: { controls: DetailControls; researchStyle: ResearchStyle }) {
  return getOutgoingRelationships(researchStyle).map((relationship) => (
    <article className="detail-record-item" key={relationship.id}>
      <h3>{getRelationshipTitle(relationship)}</h3>
      <RelationDetail controls={controls} relationship={relationship} researchStyle={researchStyle} />
    </article>
  ));
}

/** Each related direction in one line: how it relates, why (in the panel), and its two next steps. */
export function DossierRelated({ controls, researchStyle }: { controls: DetailControls; researchStyle: ResearchStyle }) {
  const relationships = getOutgoingRelationships(researchStyle);

  if (relationships.length === 0) {
    return <p className="dossier-section-lede">No reviewed related direction is recorded for this style yet.</p>;
  }

  return (
    <>
      <ul className="related-list">
        {relationships.map((relationship) => {
          const target = normalizedResearchStyles.find(({ id }) => id === relationship.targetStyleId);
          if (!target) return null;

          return (
            <li className="related-row" key={relationship.id}>
              <p className="dossier-related-title">
                <span className="dossier-chip">{RELATIONSHIP_TYPE_LABELS[relationship.type]}</span>
                <FontAwesomeIcon className="dossier-related-arrow" name="arrow-right" size={12} />
                <strong>{target.name}</strong>
              </p>
              <div className="dossier-related-actions">
                <DetailLink
                  aria-label={`Why ${researchStyle.name} relates to ${target.name}`}
                  className="normalized-related-cta"
                  controls={controls}
                  detail={{ kind: "relation", id: relationship.id }}
                >
                  Why they relate
                </DetailLink>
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
            </li>
          );
        })}
      </ul>
      <ReadAllRecord label="Why the related directions relate">
        <RelationReadAll controls={controls} researchStyle={researchStyle} />
      </ReadAllRecord>
    </>
  );
}
