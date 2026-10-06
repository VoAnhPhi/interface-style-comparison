import { VISUAL_DNA_DIMENSIONS, VISUAL_DNA_LABELS, type ResearchStyle } from "../../../domain/research";
import { Disclosure } from "../../research/Disclosure";
import { DimensionMeter } from "../../research/LevelBadges";
import { ClaimNote } from "./dossierParts";

/** One row per dimension: a descriptive meter, never a score; the reason opens below it. */
export function DossierVisualDNA({ researchStyle }: { researchStyle: ResearchStyle }) {
  return (
    <div className="dossier-matrix">
      {VISUAL_DNA_DIMENSIONS.map((dimension) => {
        const signal = researchStyle.visualDNA[dimension];

        return (
          <Disclosure
            className="dossier-row dossier-matrix-row"
            key={dimension}
            memoryKey={`${researchStyle.id}:visual-dna:${dimension}`}
            summary={
              <>
                <span className="dossier-row-label">{VISUAL_DNA_LABELS[dimension]}</span>
                <DimensionMeter level={signal.level} />
              </>
            }
          >
            <p>{signal.reason}</p>
            <ClaimNote claimId={signal.claimId} researchStyle={researchStyle} />
          </Disclosure>
        );
      })}
    </div>
  );
}
