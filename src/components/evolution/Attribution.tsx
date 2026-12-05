import { Link } from "react-router";
import {
  CLAIM_TYPE_LABELS,
  EVIDENCE_STRENGTH_LABELS,
  getClaimTypeAnchorId,
  getEvidenceStrengthAnchorId,
  type ResearchAttribution,
} from "../../domain/research";
import { getEvolutionRoute, getMethodologyRoute } from "../../routing/routes";
import { DetailLink } from "../research/detail/DetailPanel";
import type { DetailControls } from "../research/detail/useDetailParam";
import { type SourceLookup, getSourceAnchorId, describeSource } from "./sources";
import { YearText } from "./YearText";

/**
 * Numbered refs to the page's sources. Inside the detail panel (`controls`
 * given) a ref switches the panel to that source; on the page it jumps to
 * the source's entry.
 */
export function SourceRefs({
  controls,
  lookup,
  sourceIds,
}: {
  controls?: DetailControls;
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

        if (controls) {
          return (
            <DetailLink
              aria-label={`Source ${number}: ${description}`}
              className="evo-ref"
              controls={controls}
              detail={{ kind: "source", id }}
              key={id}
              title={description}
            >
              {number}
            </DetailLink>
          );
        }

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

/** The interpretation note, when the record carries one. */
export function InterpretationNote({ attribution }: { attribution: ResearchAttribution }) {
  if (!attribution.interpretationNote) {
    return null;
  }

  return (
    <p className="evo-interpretation">
      <span className="evo-interpretation-label">Interpretation note.</span>{" "}
      <YearText text={attribution.interpretationNote} />
    </p>
  );
}

/**
 * Claim type, evidence strength, and numbered sources on one line. The
 * visible pill text stays short; each link's name says what it labels.
 */
export function AttributionPills({
  attribution,
  controls,
  lookup,
}: {
  attribution: ResearchAttribution;
  controls?: DetailControls;
  lookup: SourceLookup;
}) {
  const claimType = CLAIM_TYPE_LABELS[attribution.claimType];
  const evidence = EVIDENCE_STRENGTH_LABELS[attribution.evidenceStrength];

  return (
    <div className="evo-attribution-pills">
      <Link
        aria-label={`Claim type: ${claimType}`}
        className="evo-pill"
        to={getMethodologyRoute(getClaimTypeAnchorId(attribution.claimType))}
      >
        {claimType}
      </Link>
      <Link
        aria-label={`Evidence: ${evidence}`}
        className="evo-pill is-evidence"
        to={getMethodologyRoute(getEvidenceStrengthAnchorId(attribution.evidenceStrength))}
      >
        {evidence}
      </Link>
      <SourceRefs controls={controls} lookup={lookup} sourceIds={attribution.sourceIds} />
    </div>
  );
}
