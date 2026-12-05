import type { ClaimType, ResearchSource } from "../../../domain/research";
import { DetailLink } from "../../research/detail/DetailPanel";
import type { DetailControls } from "../../research/detail/useDetailParam";
import { ClaimTypeLink } from "./dossierParts";

/**
 * Where a judgement comes from: its claim type and the sources it rests on,
 * one per line. Each recorded source opens its own notes in the detail panel.
 */
export function EvidenceTrail({
  claimType,
  controls,
  evidence,
  sources,
}: {
  claimType: ClaimType;
  controls: DetailControls;
  evidence: readonly string[];
  sources: readonly ResearchSource[];
}) {
  return (
    <div className="dossier-evidence">
      <p>Claim type: <ClaimTypeLink claimType={claimType} /></p>
      {evidence.length > 0 ? (
        <>
          <p>Evidence</p>
          <ul>
            {evidence.map((sourceId, index) => {
              const source = sources.find(({ id }) => id === sourceId);
              if (!source) return <li key={`${index}-${sourceId}`}>{sourceId}</li>;

              const title = source.publisher ? `${source.publisher}: ${source.title}` : source.title;
              return (
                <li key={`${index}-${sourceId}`}>
                  <DetailLink className="normalized-method-link" controls={controls} detail={{ kind: "source", id: source.id }}>
                    {title}
                  </DetailLink>
                </li>
              );
            })}
          </ul>
        </>
      ) : (
        <p>Evidence: not recorded</p>
      )}
    </div>
  );
}
