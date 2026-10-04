import {
  CORE_EVALUATION_CRITERIA,
  PRODUCT_TYPES,
  serializeCompareQuery,
  type CoreEvaluationCriterion,
  type ResearchStyle,
} from "../../domain/research";
import { getCompareRoute, getEvolutionRoute, getStyleRoute } from "../../routing/routes";
import type { FontAwesomeIconName } from "../icons/FontAwesomeIcon";
import {
  COMPARE_TEASER,
  CRITERION_COPY,
  FEATURED_DIRECTIONS,
  HISTORY_TEASER_LIMIT,
  STYLE_IMAGES,
  TEXTURE_ONLY_STYLES,
  type LandingImage,
  type LandingMovementSource,
} from "./landingContent";

export type ResearchIndexEntry = {
  value: number;
  label: string;
};

/** Counts read from the catalog and vocabulary, so the index never drifts from the data. */
export function getResearchIndex(styles: readonly ResearchStyle[]): ResearchIndexEntry[] {
  return [
    { value: styles.length, label: "UI directions" },
    { value: CORE_EVALUATION_CRITERIA.length, label: "core criteria" },
    { value: PRODUCT_TYPES.length, label: "product contexts" },
  ];
}

/** Catalog display name, so landing captions follow the normalized record. */
export function getStyleName(styles: readonly ResearchStyle[], id: string, fallback: string): string {
  return styles.find((style) => style.id === id)?.name ?? fallback;
}

export type LandingDirection = {
  id: string;
  label: string;
  name: string;
  summary: string;
  image: LandingImage;
  href: string;
};

export function getFeaturedDirections(styles: readonly ResearchStyle[]): LandingDirection[] {
  return FEATURED_DIRECTIONS.flatMap((direction) => {
    const style = styles.find((item) => item.id === direction.id);

    return style
      ? [{
          id: style.id,
          label: direction.label,
          name: style.name,
          summary: style.summary,
          image: direction.image,
          href: getStyleRoute(style.slug),
        }]
      : [];
  });
}

/** Shape drawn next to a level label, so a level never depends on color alone. */
export type LevelShape =
  | "ring"
  | "dot"
  | "half"
  | "caution"
  | "hollow"
  | "dash"
  | "pending"
  | "steps";

export type LevelTone = "strong" | "moderate" | "caution" | "weak" | "neutral" | "missing";

export type LevelPresentation = {
  label: string;
  shape: LevelShape;
  tone: LevelTone;
  /** Filled steps out of four; only for the `steps` shape. */
  steps?: number;
};

const NOT_EVALUATED: LevelPresentation = { label: "Not evaluated", shape: "pending", tone: "missing" };

const QUALITATIVE_LEVELS: Readonly<Record<string, LevelPresentation>> = {
  "very-strong": { label: "Very strong", shape: "ring", tone: "strong" },
  strong: { label: "Strong", shape: "dot", tone: "strong" },
  moderate: { label: "Moderate", shape: "half", tone: "moderate" },
  "requires-care": { label: "Requires care", shape: "caution", tone: "caution" },
  weak: { label: "Weak", shape: "hollow", tone: "weak" },
};

/** Implementation complexity describes cost, not quality, so it uses a neutral tone. */
const COMPLEXITY_LEVELS: Readonly<Record<string, LevelPresentation>> = {
  low: { label: "Low", shape: "steps", tone: "neutral", steps: 1 },
  medium: { label: "Medium", shape: "steps", tone: "neutral", steps: 2 },
  high: { label: "High", shape: "steps", tone: "neutral", steps: 3 },
  "very-high": { label: "Very high", shape: "steps", tone: "neutral", steps: 4 },
};

function formatControlledValue(value: string): string {
  const words = value.split("-").filter(Boolean).join(" ");
  return words.charAt(0).toUpperCase() + words.slice(1);
}

/**
 * Maps a stored level to its label and shape. Missing research stays
 * "Not evaluated"; it never falls back to a neutral-looking level.
 */
export function describeLevel(
  criterion: CoreEvaluationCriterion,
  level: string | undefined,
): LevelPresentation {
  if (!level || level === "not-evaluated") {
    return NOT_EVALUATED;
  }

  if (level === "not-applicable") {
    return { label: "Not applicable", shape: "dash", tone: "missing" };
  }

  const scale = criterion === "implementation-complexity" ? COMPLEXITY_LEVELS : QUALITATIVE_LEVELS;

  return scale[level] ?? { label: formatControlledValue(level), shape: "dash", tone: "neutral" };
}

export type CompareTeaserColumn = {
  id: string;
  name: string;
  caption: string;
  image: LandingImage;
};

export type CompareTeaserRow = {
  criterion: CoreEvaluationCriterion;
  label: string;
  icon: FontAwesomeIconName;
  levels: Array<{ styleId: string; styleName: string; level: LevelPresentation }>;
};

export type CompareTeaser = {
  columns: CompareTeaserColumn[];
  rows: CompareTeaserRow[];
  contextLabel: string;
  href: string;
};

export function getCompareTeaser(styles: readonly ResearchStyle[]): CompareTeaser {
  const subjects = COMPARE_TEASER.subjects.map((subject) => ({
    subject,
    style: styles.find((item) => item.id === subject.id),
  }));
  const columns = subjects.map(({ subject, style }) => ({
    id: subject.id,
    name: style?.name ?? subject.fallbackName,
    caption: subject.caption,
    image: subject.image,
  }));

  return {
    columns,
    rows: CORE_EVALUATION_CRITERIA.map((criterion) => ({
      criterion,
      label: CRITERION_COPY[criterion].label,
      icon: CRITERION_COPY[criterion].icon,
      levels: subjects.map(({ style }, index) => ({
        styleId: columns[index].id,
        styleName: columns[index].name,
        // Records are being rewritten in parallel, so read defensively.
        level: describeLevel(criterion, style?.evaluations?.[criterion]?.level),
      })),
    })),
    contextLabel: COMPARE_TEASER.contextLabel,
    href: getCompareRoute(serializeCompareQuery({
      styles: columns.map(({ id }) => id),
      context: COMPARE_TEASER.context,
    })),
  };
}

export type LandingMovement = {
  id: string;
  name: string;
  periodLabel: string;
  image: LandingImage | null;
  href: string;
};

export type HistoryTeaser = {
  items: LandingMovement[];
  title: string;
};

/** Picks `limit` items spread across the whole sorted range, keeping the first and the last. */
function spreadAcross<T>(items: readonly T[], limit: number): T[] {
  if (items.length <= limit) {
    return [...items];
  }

  return Array.from(
    { length: limit },
    (_, index) => items[Math.round((index * (items.length - 1)) / (limit - 1))],
  );
}

function getMovementImage(styleIds: readonly string[]): LandingImage | null {
  for (const styleId of styleIds) {
    const asset = TEXTURE_ONLY_STYLES.has(styleId) ? undefined : STYLE_IMAGES[styleId];

    if (asset) {
      return asset;
    }
  }

  return null;
}

/** An ongoing movement (no end year) sorts after a closed one that starts the same year. */
function getPeriodEnd(movement: LandingMovementSource): number {
  return movement.period.end ?? Number.MAX_SAFE_INTEGER;
}

export function getHistoryTeaser(
  movements: readonly LandingMovementSource[],
  limit = HISTORY_TEASER_LIMIT,
): HistoryTeaser {
  const sorted = [...movements].sort(
    (a, b) => a.period.start - b.period.start || getPeriodEnd(a) - getPeriodEnd(b),
  );
  const items = spreadAcross(sorted, limit).map((movement) => ({
    id: movement.id,
    name: movement.name,
    periodLabel: movement.period.label,
    image: getMovementImage(movement.styleIds),
    href: getEvolutionRoute(movement.id),
  }));
  const first = items[0];
  const last = items[items.length - 1];

  return {
    items,
    title:
      first && last && first !== last
        ? `From ${first.name} to ${last.name}.`
        : "Follow interface movements over time.",
  };
}
