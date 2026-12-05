import {
  VISUAL_DNA_DIMENSIONS,
  VISUAL_DNA_LABELS,
  type ResearchStyle,
  type VisualDNADimension,
} from "../../../domain/research";
import { DimensionMeter } from "../../research/LevelBadges";
import type { DetailControls } from "../../research/detail/useDetailParam";
import { ClaimNote } from "./dossierParts";
import { ReadAllLink, ReadAllRecord } from "../../research/detail/ReadAll";
import { LevelStrip } from "./LevelStrip";

/** One dimension's full record: its level and the reason for it. */
export function DnaDetail({ dimension, researchStyle }: { dimension: VisualDNADimension; researchStyle: ResearchStyle }) {
  const signal = researchStyle.visualDNA[dimension];

  return (
    <div className="detail-record">
      <DimensionMeter level={signal.level} />
      <p>{signal.reason}</p>
      <ClaimNote claimId={signal.claimId} researchStyle={researchStyle} />
    </div>
  );
}

/** Every dimension in order, each under its name. */
export function DnaReadAll({ researchStyle }: { researchStyle: ResearchStyle }) {
  return VISUAL_DNA_DIMENSIONS.map((dimension) => (
    <article className="detail-record-item" key={dimension}>
      <h3>{VISUAL_DNA_LABELS[dimension]}</h3>
      <DnaDetail dimension={dimension} researchStyle={researchStyle} />
    </article>
  ));
}

/** Eight descriptive levels, never scores, on one strip; each reason is one press away. */
export function DossierVisualDNA({ controls, researchStyle }: { controls: DetailControls; researchStyle: ResearchStyle }) {
  return (
    <>
      <LevelStrip
        controls={controls}
        label="Visual DNA levels"
        rows={VISUAL_DNA_DIMENSIONS.map((dimension) => ({
          ref: { kind: "dna", id: dimension },
          label: VISUAL_DNA_LABELS[dimension],
          value: <DimensionMeter level={researchStyle.visualDNA[dimension].level} />,
        }))}
      />
      <p className="read-all-row">
        <ReadAllLink controls={controls} kind="dna">Read all {VISUAL_DNA_DIMENSIONS.length} reasons</ReadAllLink>
      </p>
      <ReadAllRecord label="Visual DNA reasons">
        <DnaReadAll researchStyle={researchStyle} />
      </ReadAllRecord>
    </>
  );
}
