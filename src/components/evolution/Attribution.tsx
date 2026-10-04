import { Link } from "react-router";
import {
  CLAIM_TYPE_LABELS,
  EVIDENCE_STRENGTH_LABELS,
  getClaimTypeAnchorId,
  getEvidenceStrengthAnchorId,
  type ResearchAttribution,
} from "../../domain/research";
import { getEvolutionRoute, getMethodologyRoute } from "../../routing/routes";
import { type SourceLookup, getSourceAnchorId, describeSource } from "./sources";
import { YearText } from "./YearText";


export function SourceRefs({
  lookup,
  sourceIds,
}: {
  lookup: SourceLookup;
  sourceIds: readonly string[];
}) {
  const known = sourceIds.filter((id) => lookup.byId.has(id));

  if (known.length === 0) {
    return <span className="evo-refs-empty">No external source in this dataset</span>;
  }

  return (
    <span className="evo-refs">
      {known.map((id) => {
        const source = lookup.byId.get(id)!;
        const number = lookup.numberById.get(id)!;
        const description = describeSource(source);

        return (
          <Link
            aria-label={`Source ${number}: ${description}`}
            className="evo-ref"
            key={id}
            title={description}
            to={getEvolutionRoute(getSourceAnchorId(id))}
          >
            {number}
          </Link>
        );
      })}
    </span>
  );
}

/** Claim type, evidence strength, sources, and the interpretation note. */
export function AttributionMeta({
  attribution,
  lookup,
}: {
  attribution: ResearchAttribution;
  lookup: SourceLookup;
}) {
  return (
    <div className="evo-attribution">
      <dl className="evo-attribution-list">
        <div>
          <dt>Claim type</dt>
          <dd>
            <Link
              className="evo-claim-link"
              to={getMethodologyRoute(getClaimTypeAnchorId(attribution.claimType))}
            >
              {CLAIM_TYPE_LABELS[attribution.claimType]}
            </Link>
          </dd>
        </div>
        <div>
          <dt>Evidence</dt>
          <dd>
            <Link
              className="evo-claim-link"
              to={getMethodologyRoute(getEvidenceStrengthAnchorId(attribution.evidenceStrength))}
            >
              {EVIDENCE_STRENGTH_LABELS[attribution.evidenceStrength]}
            </Link>
          </dd>
        </div>
        <div>
          <dt>Sources</dt>
          <dd>
            <SourceRefs lookup={lookup} sourceIds={attribution.sourceIds} />
          </dd>
        </div>
      </dl>
      {attribution.interpretationNote ? (
        <p className="evo-interpretation">
          <span className="evo-interpretation-label">Interpretation note.</span>{" "}
          <YearText text={attribution.interpretationNote} />
        </p>
      ) : null}
    </div>
  );
}
