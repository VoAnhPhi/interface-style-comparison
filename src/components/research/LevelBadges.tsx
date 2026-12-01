import {
  COMPLEXITY_LEVEL_LABELS,
  COMPLEXITY_LEVELS,
  DIMENSION_LEVELS,
  DIMENSION_LEVEL_LABELS,
  EVALUATION_LEVEL_LABELS,
  EVALUATION_LEVEL_TONES,
  PRODUCT_FIT_LEVEL_LABELS,
  PRODUCT_FIT_TONES,
  RECOMMENDATION_LEVEL_LABELS,
  RECOMMENDATION_LEVEL_TONES,
  type LevelTone,
  type CompareCriterionCell,
  type ComplexityLevel,
  type DimensionLevel,
  type EvaluationLevel,
  type ProductFitLevel,
  type RecommendationLevel,
} from "../../domain/research";
import { FontAwesomeIcon, type FontAwesomeIconName } from "../icons/FontAwesomeIcon";
import "../../styles/levels.css";

type LevelDisplay = {
  icon: FontAwesomeIconName;
  tone: LevelTone;
};

/** Each level has its own glyph so the level never depends on color alone. */
const EVALUATION_LEVEL_ICONS: Record<EvaluationLevel, FontAwesomeIconName> = {
  "very-strong": "circle-check",
  strong: "check",
  moderate: "circle-half-stroke",
  "requires-care": "triangle-exclamation",
  weak: "circle-exclamation",
  "not-applicable": "minus",
  "not-evaluated": "hourglass-half",
};

const PRODUCT_FIT_ICONS: Record<ProductFitLevel, FontAwesomeIconName> = {
  excellent: "circle-check",
  high: "check",
  medium: "circle-half-stroke",
  low: "circle-exclamation",
  "use-selectively": "sliders",
  "not-recommended": "xmark",
  "not-evaluated": "hourglass-half",
};

const RECOMMENDATION_LEVEL_ICONS: Record<RecommendationLevel, FontAwesomeIconName> = {
  "very-strong-fit": "circle-check",
  "strong-fit": "check",
  "conditional-fit": "circle-half-stroke",
  "use-selectively": "sliders",
  "low-fit": "circle-exclamation",
};

function LevelBadge({ display, label }: { display: LevelDisplay; label: string }) {
  return (
    <span className={`cmp-level cmp-level--${display.tone}`}>
      <FontAwesomeIcon name={display.icon} size={14} />
      <span>{label}</span>
    </span>
  );
}

export function EvaluationLevelBadge({ level }: { level: EvaluationLevel }) {
  return (
    <LevelBadge
      display={{ icon: EVALUATION_LEVEL_ICONS[level], tone: EVALUATION_LEVEL_TONES[level] }}
      label={EVALUATION_LEVEL_LABELS[level]}
    />
  );
}

export function ProductFitBadge({ level }: { level: ProductFitLevel }) {
  return (
    <LevelBadge
      display={{ icon: PRODUCT_FIT_ICONS[level], tone: PRODUCT_FIT_TONES[level] }}
      label={PRODUCT_FIT_LEVEL_LABELS[level]}
    />
  );
}

export function RecommendationLevelBadge({ level }: { level: RecommendationLevel }) {
  return (
    <LevelBadge
      display={{ icon: RECOMMENDATION_LEVEL_ICONS[level], tone: RECOMMENDATION_LEVEL_TONES[level] }}
      label={RECOMMENDATION_LEVEL_LABELS[level]}
    />
  );
}

/** A cost (implementation complexity, performance risk): more filled pips mean more of it, not lower quality. */
export function ComplexityBadge({ level }: { level: ComplexityLevel }) {
  const filled = COMPLEXITY_LEVELS.indexOf(level) + 1;

  return (
    <span className="cmp-level cmp-level--cost">
      <span aria-hidden="true" className="cmp-pips">
        {COMPLEXITY_LEVELS.map((pip, index) => (
          <i className={index < filled ? "is-on" : undefined} key={pip} />
        ))}
      </span>
      <span>{COMPLEXITY_LEVEL_LABELS[level]}</span>
    </span>
  );
}

export function CriterionLevel({ cell }: { cell: CompareCriterionCell }) {
  return cell.kind === "complexity"
    ? <ComplexityBadge level={cell.level} />
    : <EvaluationLevelBadge level={cell.level} />;
}

type DimensionMeterProps = {
  level: DimensionLevel;
  /**
   * Id of the element that names what is measured, such as a style name in a
   * legend. With it the meter is exposed as a meter named by that element;
   * without it the visible label carries the level on its own.
   */
  labelledBy?: string;
};

/** Descriptive Visual DNA bar; the text label carries the level for assistive technology. */
export function DimensionMeter({ level, labelledBy }: DimensionMeterProps) {
  const filled = DIMENSION_LEVELS.indexOf(level) + 1;
  const label = DIMENSION_LEVEL_LABELS[level];
  const meter = labelledBy
    ? {
      "aria-labelledby": labelledBy,
      "aria-valuemax": DIMENSION_LEVELS.length,
      "aria-valuemin": 1,
      "aria-valuenow": filled,
      "aria-valuetext": label,
      role: "meter",
    }
    : undefined;

  return (
    <span className="cmp-dna-value" {...meter}>
      <span aria-hidden="true" className="cmp-dna-bar">
        {DIMENSION_LEVELS.map((segment, index) => (
          <i className={index < filled ? "is-on" : undefined} key={segment} />
        ))}
      </span>
      <span className="cmp-dna-level">{label}</span>
    </span>
  );
}

export type DiffStatus = "differs" | "same" | "not-comparable";

const DIFF_DISPLAY: Record<DiffStatus, { icon: FontAwesomeIconName; word: string }> = {
  differs: { icon: "code-branch", word: "Differs" },
  same: { icon: "link", word: "Same" },
  "not-comparable": { icon: "minus", word: "Not comparable" },
};

/**
 * Whether the compared styles differ on one row: a glyph and a short word
 * that is also what assistive technology reads. It never ranks.
 */
export function DiffMarker({ status }: { status: DiffStatus }) {
  const display = DIFF_DISPLAY[status];

  return (
    <span className={`cmp-diff cmp-diff--${status}`}>
      <FontAwesomeIcon name={display.icon} size={12} />
      <span>{display.word}</span>
    </span>
  );
}
