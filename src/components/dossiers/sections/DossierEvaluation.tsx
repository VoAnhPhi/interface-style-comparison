import {
  COMPLEXITY_LEVEL_LABELS,
  CORE_EVALUATION_CRITERIA,
  CRITERION_LABELS,
  EXTENDED_EVALUATION_CRITERIA,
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
import { Disclosure, DisclosureGroup } from "../../research/Disclosure";
import { ComplexityBadge, EvaluationLevelBadge } from "../../research/LevelBadges";
import { DetailList, MethodologyLink } from "./dossierParts";
import { EvidenceTrail } from "./EvidenceTrail";

/** Levels whose reason stays on screen, so weaknesses read without a click. */
const FLAGGED_LEVELS: ReadonlySet<EvaluationLevel> = new Set(["requires-care", "weak"]);
/**
 * Performance risk at these levels is a risk to plan around, so its reason stays
 * visible too. Implementation complexity is never flagged: it is a cost, not a weakness.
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

function EvaluationRow({ evaluation, researchStyle }: { evaluation: Evaluation; researchStyle: ResearchStyle }) {
  const level = describeLevel(evaluation);
  const rowClass = [
    "dossier-row",
    level.isFlagged ? "is-flagged" : "",
    evaluation.level === "not-evaluated" ? "is-not-evaluated" : "",
  ].filter(Boolean).join(" ");

  return (
    <Disclosure
      className={rowClass}
      memoryKey={`${researchStyle.id}:evaluation:${evaluation.criterion}`}
      summary={
        <>
          <span className="dossier-row-title">
            <span className="dossier-row-label">{CRITERION_LABELS[evaluation.criterion]}</span>
            {level.isFlagged ? <span className="dossier-row-note">{evaluation.reason}</span> : null}
          </span>
          {level.badge}
        </>
      }
    >
      {level.isFlagged ? null : <p>{evaluation.reason}</p>}
      <DetailList label="Strengths" values={evaluation.strengths} />
      <DetailList label="Risks" values={evaluation.risks} />
      <DetailList label="Conditions" values={evaluation.conditions} />
      <EvidenceTrail claimType={evaluation.claimType} evidence={evaluation.evidence} sources={researchStyle.sources} />
      <p className="dossier-row-links">
        <span>
          Criterion:{" "}
          <MethodologyLink anchorId={getCriterionAnchorId(evaluation.criterion)}>
            {CRITERION_LABELS[evaluation.criterion]}
          </MethodologyLink>
        </span>
        <span>Level: <MethodologyLink anchorId={level.anchorId}>{level.label}</MethodologyLink></span>
      </p>
    </Disclosure>
  );
}

/**
 * Ten criteria as rows, the six core criteria first: the level badge on top,
 * reasons and evidence one press away.
 */
export function DossierEvaluation({ groupId, researchStyle }: { groupId: string; researchStyle: ResearchStyle }) {
  return (
    <DisclosureGroup className="dossier-rows" id={groupId}>
      {CORE_EVALUATION_CRITERIA.map((criterion) => (
        <EvaluationRow evaluation={researchStyle.evaluations[criterion]} key={criterion} researchStyle={researchStyle} />
      ))}
      {EXTENDED_EVALUATION_CRITERIA.map((criterion) => (
        <EvaluationRow evaluation={researchStyle.extendedEvaluations[criterion]} key={criterion} researchStyle={researchStyle} />
      ))}
    </DisclosureGroup>
  );
}
