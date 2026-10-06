import type { ClaimType, ResearchSource } from "../../../domain/research";
import { ClaimTypeLink } from "./dossierParts";

/** Where a judgement comes from: its claim type and the sources it rests on, one per line. */
export function EvidenceTrail({
  claimType,
  evidence,
  sources,
}: {
  claimType: ClaimType;
  evidence: readonly string[];
  sources: readonly ResearchSource[];
}) {
  const evidenceTitles = evidence.map((sourceId) => {
    const source = sources.find(({ id }) => id === sourceId);

    if (!source) return sourceId;
    return source.publisher ? `${source.publisher}: ${source.title}` : source.title;
  });

  return (
    <div className="dossier-evidence">
      <p>Claim type: <ClaimTypeLink claimType={claimType} /></p>
      {evidenceTitles.length > 0 ? (
        <>
          <p>Evidence</p>
          <ul>
            {evidenceTitles.map((title, index) => <li key={`${index}-${title}`}>{title}</li>)}
          </ul>
        </>
      ) : (
        <p>Evidence: not recorded</p>
      )}
    </div>
  );
}
