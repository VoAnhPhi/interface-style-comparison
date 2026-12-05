import {
  COMPLEXITY_LEVEL_LABELS,
  CRITERION_LABELS,
  EVALUATION_LEVEL_LABELS,
  getComplexityLevelAnchorId,
  getCriterionAnchorId,
  getEvaluationLevelAnchorId,
  isCostEvaluation,
  type ComplexityLevel,
  type Evaluation,
  type EvaluationLevel,
  type ResearchStyle,
} from "../../../domain/research";
import { ComplexityBadge, EvaluationLevelBadge } from "../../research/LevelBadges";
import { getOrderedEvaluations } from "../detail/detailRecord";
import type { DetailControls } from "../../research/detail/useDetailParam";
import { DetailList, MethodologyLink } from "./dossierParts";
import { EvidenceTrail } from "./EvidenceTrail";
import { ReadAllLink, ReadAllRecord } from "../../research/detail/ReadAll";
import { LevelStrip, RiskNote } from "./LevelStrip";

/** Levels that flag a weakness: their risks stay on the page. */
const FLAGGED_LEVELS: ReadonlySet<EvaluationLevel> = new Set(["requires-care", "weak"]);
/**
 * Performance risk at these levels is a risk to plan around, so it is flagged
 * too. Implementation complexity is never flagged: it is a cost, not a weakness.
 */
const FLAGGED_PERFORMANCE_RISK: ReadonlySet<ComplexityLevel> = new Set(["high", "very-high"]);

function describeLevel(evaluation: Evaluation) {
  return isCostEvaluation(evaluation)
    ? {
      anchorId: getComplexityLevelAnchorId(evaluation.level),
      badge: <ComplexityBadge level={evaluation.level} />,
      isFlagged: evaluation.criterion === "performance-risk" && FLAGGED_PERFORMANCE_RISK.has(evaluation.level),
      label: COMPLEXITY_LEVEL_LABELS[evaluation.level],
    }
    : {
      anchorId: getEvaluationLevelAnchorId(evaluation.level),
      badge: <EvaluationLevelBadge level={evaluation.level} />,
      isFlagged: FLAGGED_LEVELS.has(evaluation.level),
      label: EVALUATION_LEVEL_LABELS[evaluation.level],
    };
}

/** One criterion's full record: level, reason, strengths, risks, conditions, evidence, and where its terms are defined. */
export function EvaluationDetail({ controls, evaluation, researchStyle }: { controls: DetailControls; evaluation: Evaluation; researchStyle: ResearchStyle }) {
  const level = describeLevel(evaluation);

  return (
    <div className="detail-record">
      {level.badge}
      <p>{evaluation.reason}</p>
      <DetailList label="Strengths" values={evaluation.strengths} />
      <DetailList label="Risks" values={evaluation.risks} />
      <DetailList label="Conditions" values={evaluation.conditions} />
      <EvidenceTrail claimType={evaluation.claimType} controls={controls} evidence={evaluation.evidence} sources={researchStyle.sources} />
      <p className="dossier-row-links">
        <span>
          Criterion:{" "}
          <MethodologyLink anchorId={getCriterionAnchorId(evaluation.criterion)}>
            {CRITERION_LABELS[evaluation.criterion]}
          </MethodologyLink>
        </span>
        <span>Level: <MethodologyLink anchorId={level.anchorId}>{level.label}</MethodologyLink></span>
      </p>
    </div>
  );
}

export function EvaluationReadAll({ controls, researchStyle }: { controls: DetailControls; researchStyle: ResearchStyle }) {
  return getOrderedEvaluations(researchStyle).map((evaluation) => (
    <article className="detail-record-item" key={evaluation.criterion}>
      <h3>{CRITERION_LABELS[evaluation.criterion]}</h3>
      <EvaluationDetail controls={controls} evaluation={evaluation} researchStyle={researchStyle} />
    </article>
  ));
}

/**
 * Ten criteria on one strip, the six core ones first. A flagged criterion
 * keeps the risks its record lists on the page; every reason is in the panel.
 */
export function DossierEvaluation({ controls, researchStyle }: { controls: DetailControls; researchStyle: ResearchStyle }) {
  const evaluations = getOrderedEvaluations(researchStyle);

  return (
    <>
      <LevelStrip
        controls={controls}
        label="Evaluation levels"
        rows={evaluations.map((evaluation) => {
          const level = describeLevel(evaluation);

          return {
            ref: { kind: "evaluation", id: evaluation.criterion },
            label: CRITERION_LABELS[evaluation.criterion],
            value: level.badge,
            note: level.isFlagged ? <RiskNote risks={evaluation.risks} /> : undefined,
            isFlagged: level.isFlagged,
            isMuted: evaluation.level === "not-evaluated",
          };
        })}
      />
      <p className="read-all-row">
        <ReadAllLink controls={controls} kind="evaluation">Read all {evaluations.length} reasons</ReadAllLink>
      </p>
      <ReadAllRecord label="Evaluation reasons">
        <EvaluationReadAll controls={controls} researchStyle={researchStyle} />
      </ReadAllRecord>
    </>
  );
}
