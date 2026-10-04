import {
  COMPLEXITY_LEVEL_LABELS,
  COMPLEXITY_LEVELS,
  DIMENSION_LEVELS,
  DIMENSION_LEVEL_LABELS,
  EVALUATION_LEVEL_LABELS,
  EVALUATION_LEVEL_TONES,
  PRODUCT_FIT_LEVEL_LABELS,
  PRODUCT_FIT_TONES,
  type LevelTone,
  type CompareCriterionCell,
  type ComplexityLevel,
  type DimensionLevel,
  type EvaluationLevel,
  type ProductFitLevel,
} from "../../domain/research";
import { FontAwesomeIcon, type FontAwesomeIconName } from "../icons/FontAwesomeIcon";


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

/** Implementation complexity is a cost: more filled pips mean more work, not lower quality. */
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

/** Descriptive Visual DNA bar; the text label carries the level for assistive technology. */
export function DimensionMeter({ level }: { level: DimensionLevel }) {
  const filled = DIMENSION_LEVELS.indexOf(level) + 1;

  return (
    <span className="cmp-dna-value">
      <span aria-hidden="true" className="cmp-dna-bar">
        {DIMENSION_LEVELS.map((segment, index) => (
          <i className={index < filled ? "is-on" : undefined} key={segment} />
        ))}
      </span>
      <span className="cmp-dna-level">{DIMENSION_LEVEL_LABELS[level]}</span>
    </span>
  );
}
