/**
 * Context-aware Compare interpretation (S3-CMP-002). Builds criteria rows,
 * Visual DNA rows, product fit, conditional guidance, and pairwise trade-offs
 * from normalized records. It never names a winner and never scores a style:
 * qualitative levels are ranked internally only to find where directions differ.
 */
import { PRODUCT_CONTEXTS } from "./context";
import type { ResearchStyle } from "./style";
import {
  CORE_EVALUATION_CRITERIA,
  VISUAL_DNA_DIMENSIONS,
  type ClaimType,
  type ComparisonContext,
  type ComplexityLevel,
  type ContentStatus,
  type CoreEvaluationCriterion,
  type DimensionLevel,
  type EvaluationLevel,
  type ProductFitLevel,
  type ProductType,
  type ProductionReadiness,
  type ReviewStatus,
  type StyleClassification,
  type StyleMaturity,
  type VisualDNADimension,
} from "./vocabulary";

export type CompareContextFocus = {
  /** Core criteria that carry the most weight in this context, most important first. */
  criteria: readonly CoreEvaluationCriterion[];
  /** Visual DNA dimensions worth reading first in this context. Descriptive, not ranked. */
  visualDNA: readonly VisualDNADimension[];
  rationale: string;
  claimType: "project-inference";
};

/**
 * Which criteria and Visual DNA dimensions matter most per product context.
 * This is the project's own inference from the canonical product context
 * characteristics, not an external standard.
 */
export const CONTEXT_FOCUS: Readonly<Record<ProductType, CompareContextFocus>> = {
  "saas-product": {
    criteria: ["usability", "scalability", "accessibility", "visual-expression"],
    visualDNA: ["density", "brand-expression", "surface-complexity"],
    rationale:
      "SaaS products pair onboarding with recurring workflows, so task clarity and a component system that scales matter most, with enough brand expression to stay recognizable.",
    claimType: "project-inference",
  },
  "dashboard-admin": {
    criteria: ["information-density", "usability", "accessibility", "scalability"],
    visualDNA: ["density", "contrast-dependency", "decoration", "visual-weight"],
    rationale:
      "Operational dashboards are scanned in long, data-heavy sessions, so dense information, clear task flow, and accessible contrast outweigh visual expression.",
    claimType: "project-inference",
  },
  "marketing-landing": {
    criteria: ["visual-expression", "usability"],
    visualDNA: ["brand-expression", "decoration", "motion", "visual-weight"],
    rationale:
      "Landing pages communicate value in short sessions, so brand expression leads while the path to the next action stays clear.",
    claimType: "project-inference",
  },
  portfolio: {
    criteria: ["visual-expression"],
    visualDNA: ["brand-expression", "decoration", "visual-weight"],
    rationale:
      "A portfolio presents authorship and a creative point of view, so expressive composition carries more weight than dense task support.",
    claimType: "project-inference",
  },
  ecommerce: {
    criteria: ["usability", "accessibility", "visual-expression"],
    visualDNA: ["density", "brand-expression", "contrast-dependency"],
    rationale:
      "Shoppers find, evaluate, and buy in transactional flows, so clear tasks and accessible controls come first, with brand expression supporting trust and distinction.",
    claimType: "project-inference",
  },
  documentation: {
    criteria: ["usability", "accessibility", "information-density"],
    visualDNA: ["density", "contrast-dependency", "decoration"],
    rationale:
      "Documentation is searched and read in long sessions, so findability, readable contrast, and information-rich layouts matter more than decoration.",
    claimType: "project-inference",
  },
  "content-platform": {
    criteria: ["accessibility", "usability", "visual-expression"],
    visualDNA: ["contrast-dependency", "density", "brand-expression"],
    rationale:
      "Reading-centered platforms need comfortable, accessible long-form reading, with enough brand character to make the publication recognizable.",
    claimType: "project-inference",
  },
  "consumer-product": {
    criteria: ["usability", "accessibility", "visual-expression"],
    visualDNA: ["brand-expression", "motion", "surface-complexity"],
    rationale:
      "Consumer products serve a broad audience in frequent, short sessions, so approachable task flow and accessibility sit beside a distinct brand.",
    claimType: "project-inference",
  },
  "enterprise-system": {
    criteria: ["scalability", "information-density", "usability", "accessibility"],
    visualDNA: ["density", "decoration", "contrast-dependency", "surface-complexity"],
    rationale:
      "ERP, CRM, and internal tools grow for years across many workflows, so scalability, dense task support, and accessibility dominate the decision.",
    claimType: "project-inference",
  },
  "experimental-experience": {
    criteria: ["visual-expression", "implementation-complexity"],
    visualDNA: ["motion", "decoration", "depth", "brand-expression"],
    rationale:
      "Experimental experiences treat novelty as part of the goal, so visual expression leads and implementation cost decides how far an effect can go.",
    claimType: "project-inference",
  },
};

type CompareCellDetail = {
  styleId: string;
  reason: string;
  strengths: readonly string[];
  risks: readonly string[];
  conditions: readonly string[];
  claimType: ClaimType;
};

/**
 * One direction's level on one core criterion. Implementation complexity uses
 * `ComplexityLevel`, which describes cost rather than quality.
 */
export type CompareCriterionCell =
  | (CompareCellDetail & {
    kind: "evaluation";
    level: EvaluationLevel;
    /** True for `not-evaluated`: research is missing, never a neutral level. */
    isMissing: boolean;
  })
  | (CompareCellDetail & {
    kind: "complexity";
    level: ComplexityLevel;
    isMissing: false;
  });

export type CompareCriterionRow = {
  criterion: CoreEvaluationCriterion;
  /** The selected context weights this criterion more heavily. */
  isFocus: boolean;
  /** At least two selected directions have an evaluated level here. */
  comparable: boolean;
  /** Evaluated levels differ between at least two selected directions. */
  differs: boolean;
  cells: CompareCriterionCell[];
};

export type CompareVisualDNACell = {
  styleId: string;
  level: DimensionLevel;
  reason: string;
  claimId: string;
};

/** Descriptive only: a higher Visual DNA level is not better. */
export type CompareVisualDNARow = {
  dimension: VisualDNADimension;
  isFocus: boolean;
  differs: boolean;
  cells: CompareVisualDNACell[];
};

export type CompareProductFitCell = CompareCellDetail & {
  level: ProductFitLevel;
  isMissing: boolean;
};

export type CompareProductFitRow = {
  productType: ProductType;
  contextName: string;
  cells: CompareProductFitCell[];
};

export type CompareStyleOverview = {
  id: string;
  slug: string;
  name: string;
  summary: string;
  characteristics: readonly string[];
  classifications: readonly StyleClassification[];
  maturity: StyleMaturity;
  productionReadiness: ProductionReadiness;
  contentStatus: ContentStatus;
  reviewStatus: ReviewStatus;
  /** Product fit for the selected context; null in the general context. */
  contextFit: CompareProductFitCell | null;
};

export type CompareGuidanceKind =
  | "choose"
  | "use-selectively"
  | "avoid-full-system";

export type CompareGuidanceStatement = {
  kind: CompareGuidanceKind;
  text: string;
};

/**
 * `product-fit` guidance rests on an evaluated fit for the selected context;
 * `characteristics` guidance uses production readiness and criterion levels
 * because no context was chosen or its fit is not evaluated yet.
 */
export type CompareGuidanceBasis = "product-fit" | "characteristics";

export type CompareStyleGuidance = {
  styleId: string;
  styleName: string;
  statements: CompareGuidanceStatement[];
  basis: CompareGuidanceBasis;
  /** The evaluated product-fit reason, when the guidance rests on one. */
  reason: string | null;
  conditions: string[];
  watchFor: string[];
  claimType: "project-inference";
};

export type CompareTradeOff = {
  styleIds: readonly [string, string];
  criteria: CoreEvaluationCriterion[];
  text: string;
  claimType: "project-inference";
};

export type CompareMissingItem =
  | { kind: "criterion"; criterion: CoreEvaluationCriterion }
  | { kind: "product-fit"; productType: ProductType };

export type CompareMissingData = {
  styleId: string;
  styleName: string;
  items: CompareMissingItem[];
};

export type CompareNoticeKind =
  | "general-context"
  | "research-draft"
  | "no-trade-offs";

export type CompareNotice = {
  kind: CompareNoticeKind;
  message: string;
  styleIds: string[];
};

export type CompareResult = {
  context: ComparisonContext;
  contextName: string;
  /** Null in the general context, which weights every criterion equally. */
  focus: CompareContextFocus | null;
  styles: CompareStyleOverview[];
  criteria: CompareCriterionRow[];
  visualDNA: CompareVisualDNARow[];
  /** Only present for a concrete product context. */
  productFit: CompareProductFitRow | null;
  guidance: CompareStyleGuidance[];
  tradeOffs: CompareTradeOff[];
  missingData: CompareMissingData[];
  notices: CompareNotice[];
};

const QUALITY_RANK: Partial<Record<EvaluationLevel, number>> = {
  "very-strong": 5,
  strong: 4,
  moderate: 3,
  "requires-care": 2,
  weak: 1,
};

/** Lower implementation cost ranks higher; complexity is a cost, not a quality. */
const COST_RANK: Record<ComplexityLevel, number> = {
  low: 4,
  medium: 3,
  high: 2,
  "very-high": 1,
};

/** Criteria whose trade-off phrases merge into "more usability and accessibility headroom". */
type HeadroomCriterion = "usability" | "accessibility";

function isHeadroomCriterion(criterion: CoreEvaluationCriterion): criterion is HeadroomCriterion {
  return criterion === "usability" || criterion === "accessibility";
}

/** Noun phrases for trade-offs, for criteria outside the merged "headroom" phrase. */
const ADVANTAGE_PHRASES: Record<Exclude<CoreEvaluationCriterion, HeadroomCriterion>, string> = {
  "implementation-complexity": "lower implementation cost",
  scalability: "more room to scale",
  "information-density": "more support for dense information",
  "visual-expression": "more visual expression",
};

/** Completes "Choose X when ..." for a criterion the direction handles well. */
const NEED_CLAUSES: Record<CoreEvaluationCriterion, string> = {
  usability: "users need an effortless task flow",
  accessibility: "accessibility headroom is a priority",
  "implementation-complexity": "the team needs to keep implementation cost low",
  scalability: "the system must grow across many workflows",
  "information-density": "screens must carry dense data",
  "visual-expression": "visual identity must stand out",
};

/** Completes "Avoid X as the full system when ..." for a criterion that needs care. */
const AVOID_CLAUSES: Record<CoreEvaluationCriterion, string> = {
  usability: "users depend on fast, repeated task completion",
  accessibility: "accessibility is critical",
  "implementation-complexity": "the team needs a low-cost build",
  scalability: "the product must scale across many workflows",
  "information-density": "screens must carry dense data",
  "visual-expression": "the brand depends on a distinctive look",
};

/** Completes "Avoid X as the full system when ..." when readiness, not a criterion, limits the role. */
const READINESS_AVOID_CLAUSES: Record<ProductionReadiness, string> = {
  "production-ready": "most screens carry everyday product work",
  "production-with-constraints": "the team cannot enforce the conditions it depends on",
  "use-selectively": "most screens carry everyday product work",
  "prototype-only": "the product must hold up in long-term production use",
  "historical-reference": "the product needs a contemporary production baseline",
};

const CONTENT_STATUS_PHRASES: Record<ContentStatus, string> = {
  draft: "draft",
  "under-review": "under review",
  published: "published",
  incomplete: "incomplete",
  "needs-update": "needs update",
  archived: "archived",
};

type GuidanceStance = CompareGuidanceKind;

const FIT_STANCES: Record<Exclude<ProductFitLevel, "not-evaluated">, GuidanceStance> = {
  excellent: "choose",
  high: "choose",
  medium: "choose",
  low: "avoid-full-system",
  "use-selectively": "use-selectively",
  "not-recommended": "avoid-full-system",
};

const READINESS_STANCES: Record<ProductionReadiness, GuidanceStance> = {
  "production-ready": "choose",
  "production-with-constraints": "choose",
  "use-selectively": "use-selectively",
  "prototype-only": "use-selectively",
  "historical-reference": "use-selectively",
};

/** Readiness levels that describe selected surfaces rather than a full product system. */
const PARTIAL_READINESS = new Set<ProductionReadiness>([
  "use-selectively",
  "prototype-only",
  "historical-reference",
]);

const GUIDANCE_DETAIL_LIMIT = 3;

type StyleProfile = {
  style: ResearchStyle;
  fit: CompareProductFitCell | null;
  cells: CompareCriterionCell[];
  /** Considered criteria with an evaluated level, in focus order. */
  evaluated: CoreEvaluationCriterion[];
  /** Criteria where this direction leads the selection, in focus order. */
  advantages: CoreEvaluationCriterion[];
  /** Criteria where no other selected direction has a higher level. */
  notBehind: CoreEvaluationCriterion[];
  /** Criteria rated strong or very strong, or low implementation cost. */
  strengths: CoreEvaluationCriterion[];
  /** Criteria rated requires care, or high implementation cost. */
  cautions: CoreEvaluationCriterion[];
  /** Criteria rated weak, or very high implementation cost. */
  weaknesses: CoreEvaluationCriterion[];
};

export function getComparisonContextName(context: ComparisonContext): string {
  if (context === "general") {
    return "General";
  }

  return PRODUCT_CONTEXTS.find(({ id }) => id === context)?.name ?? context;
}

function joinList(items: readonly string[], conjunction: "and" | "or"): string {
  if (items.length <= 1) {
    return items[0] ?? "";
  }

  if (items.length === 2) {
    return `${items[0]} ${conjunction} ${items[1]}`;
  }

  return `${items.slice(0, -1).join(", ")}, ${conjunction} ${items[items.length - 1]}`;
}

/** Lowercases a leading capital unless the word is an acronym such as "UI". */
function toSentenceFragment(text: string): string {
  const first = text.charAt(0);
  const second = text.charAt(1);

  if (second && second !== second.toLowerCase()) {
    return text;
  }

  return first.toLowerCase() + text.slice(1);
}

function unique(values: readonly string[]): string[] {
  return [...new Set(values.map((value) => value.trim()).filter(Boolean))];
}

function toCriterionCell(
  style: ResearchStyle,
  criterion: CoreEvaluationCriterion,
): CompareCriterionCell {
  const evaluation = style.evaluations[criterion];
  const detail: CompareCellDetail = {
    styleId: style.id,
    reason: evaluation.reason,
    strengths: evaluation.strengths,
    risks: evaluation.risks,
    conditions: evaluation.conditions,
    claimType: evaluation.claimType,
  };

  if (evaluation.criterion === "implementation-complexity") {
    return { ...detail, kind: "complexity", level: evaluation.level, isMissing: false };
  }

  return {
    ...detail,
    kind: "evaluation",
    level: evaluation.level,
    isMissing: evaluation.level === "not-evaluated",
  };
}

export type LevelReading =
  | { kind: "evaluation"; level: EvaluationLevel }
  | { kind: "complexity"; level: ComplexityLevel };

/**
 * Internal ordinal only; never displayed. Null for missing or not-applicable
 * levels. Compare and Finder both read who leads on a criterion from here, so
 * the two pages cannot disagree.
 */
export function getHeadroomRank(cell: LevelReading): number | null {
  if (cell.kind === "complexity") {
    return COST_RANK[cell.level];
  }

  return QUALITY_RANK[cell.level] ?? null;
}

function isStrongCell(cell: CompareCriterionCell): boolean {
  return cell.kind === "complexity"
    ? cell.level === "low"
    : cell.level === "very-strong" || cell.level === "strong";
}

function isCautionCell(cell: CompareCriterionCell): boolean {
  return cell.kind === "complexity"
    ? cell.level === "high"
    : cell.level === "requires-care";
}

function isWeakCell(cell: CompareCriterionCell): boolean {
  return cell.kind === "complexity"
    ? cell.level === "very-high"
    : cell.level === "weak";
}

function getEvaluatedRanks(cells: readonly CompareCriterionCell[]): number[] {
  return cells
    .map(getHeadroomRank)
    .filter((rank): rank is number => rank !== null);
}

function buildCriterionRow(
  styles: readonly ResearchStyle[],
  criterion: CoreEvaluationCriterion,
  focus: CompareContextFocus | null,
): CompareCriterionRow {
  const cells = styles.map((style) => toCriterionCell(style, criterion));
  const ranks = getEvaluatedRanks(cells);

  return {
    criterion,
    isFocus: focus?.criteria.includes(criterion) ?? false,
    comparable: ranks.length >= 2,
    differs: new Set(ranks).size > 1,
    cells,
  };
}

function buildVisualDNARow(
  styles: readonly ResearchStyle[],
  dimension: VisualDNADimension,
  focus: CompareContextFocus | null,
): CompareVisualDNARow {
  const cells = styles.map((style) => {
    const signal = style.visualDNA[dimension];

    return {
      styleId: style.id,
      level: signal.level,
      reason: signal.reason,
      claimId: signal.claimId,
    };
  });

  return {
    dimension,
    isFocus: focus?.visualDNA.includes(dimension) ?? false,
    differs: new Set(cells.map(({ level }) => level)).size > 1,
    cells,
  };
}

function toProductFitCell(
  style: ResearchStyle,
  productType: ProductType,
): CompareProductFitCell {
  const fit = style.productFit.find((candidate) => candidate.productType === productType);

  if (!fit) {
    return {
      styleId: style.id,
      level: "not-evaluated",
      reason: "No product-fit record exists for this context yet.",
      strengths: [],
      risks: [],
      conditions: [],
      claimType: "project-inference",
      isMissing: true,
    };
  }

  return {
    styleId: style.id,
    level: fit.level,
    reason: fit.reason,
    strengths: fit.strengths,
    risks: fit.risks,
    conditions: fit.conditions,
    claimType: fit.claimType,
    isMissing: fit.level === "not-evaluated",
  };
}

function profileStyle(
  style: ResearchStyle,
  index: number,
  rows: ReadonlyMap<CoreEvaluationCriterion, CompareCriterionRow>,
  considered: readonly CoreEvaluationCriterion[],
  fit: CompareProductFitCell | null,
): StyleProfile {
  const profile: StyleProfile = {
    style,
    fit,
    cells: [],
    evaluated: [],
    advantages: [],
    notBehind: [],
    strengths: [],
    cautions: [],
    weaknesses: [],
  };

  considered.forEach((criterion) => {
    const row = rows.get(criterion);
    const cell = row?.cells[index];

    if (!row || !cell) {
      return;
    }

    const rank = getHeadroomRank(cell);

    if (rank === null) {
      return;
    }

    profile.cells.push(cell);
    profile.evaluated.push(criterion);
    const otherRanks = getEvaluatedRanks(row.cells.filter((_, cellIndex) => cellIndex !== index));

    if (otherRanks.every((other) => other <= rank)) {
      profile.notBehind.push(criterion);

      if (otherRanks.some((other) => other < rank)) {
        profile.advantages.push(criterion);
      }
    }

    if (isStrongCell(cell)) profile.strengths.push(criterion);
    if (isCautionCell(cell)) profile.cautions.push(criterion);
    if (isWeakCell(cell)) profile.weaknesses.push(criterion);
  });

  return profile;
}

/**
 * A lead over the other selected directions only becomes a "choose when"
 * reason when the level itself is strong; leading with a moderate level is a
 * trade-off, not a reason to pick the direction. Strengths the direction
 * shares at the top come next, then any strength.
 */
function getChooseClause(profile: StyleProfile): string {
  const isStrong = (criterion: CoreEvaluationCriterion) => profile.strengths.includes(criterion);
  const strongLeads = profile.advantages.filter(isStrong);
  const strongTies = profile.notBehind.filter(isStrong);
  const basis =
    strongLeads.length > 0 ? strongLeads
      : strongTies.length > 0 ? strongTies
        : profile.strengths;

  if (basis.length > 0) {
    return joinList(basis.slice(0, 2).map((criterion) => NEED_CLAUSES[criterion]), "and");
  }

  const traits = profile.style.characteristics.slice(0, 2).map(toSentenceFragment);

  if (traits.length > 0) {
    return `its ${joinList(traits, "and")} ${traits.length === 1 ? "suits" : "suit"} the product`;
  }

  return "its definition matches what the product needs";
}

/**
 * Like `getChooseClause`, visual expression only becomes a reason to use a
 * direction on a few surfaces when its own level is strong; leading a
 * selection with a moderate level is not one. The clause is also skipped when
 * the card's avoid statement rests on visual expression, so one card never
 * argues both ways.
 */
function getSelectiveClause(
  profile: StyleProfile,
  avoidCriteria: readonly CoreEvaluationCriterion[],
): string {
  const readiness = profile.style.productionReadiness;

  if (readiness === "prototype-only") {
    return "the work is a concept, demo, or experiment";
  }

  if (readiness === "historical-reference") {
    return "you need a historical reference or a deliberate nostalgic accent";
  }

  if (
    profile.strengths.includes("visual-expression")
    && !avoidCriteria.includes("visual-expression")
  ) {
    return "a few surfaces, such as hero sections or highlights, need more visual expression";
  }

  return "only selected surfaces or components need its treatment";
}

/** Why the guidance limits a direction's role: its levels, its evaluated fit, or its readiness. */
type AvoidTrigger = "levels" | "fit" | "readiness";

/**
 * The criteria behind avoiding a full-system role, in order of evidence:
 * criteria the direction handles weakly or with care; for an evaluated fit
 * that limits the role, the first focus criterion it does not handle
 * strongly. Empty when readiness alone limits the role.
 */
function getAvoidCriteria(
  profile: StyleProfile,
  focus: CompareContextFocus | null,
  trigger: AvoidTrigger,
): CoreEvaluationCriterion[] {
  const notStrongFocus = trigger === "fit" && focus
    ? focus.criteria.filter((criterion) =>
      profile.evaluated.includes(criterion) && !profile.strengths.includes(criterion),
    ).slice(0, 1)
    : [];
  const criteria =
    profile.weaknesses.length > 0 ? profile.weaknesses
      : profile.cautions.length > 0 ? profile.cautions
        : notStrongFocus;

  return criteria.slice(0, 2);
}

function getAvoidClause(
  profile: StyleProfile,
  avoidCriteria: readonly CoreEvaluationCriterion[],
): string {
  if (avoidCriteria.length > 0) {
    return joinList(avoidCriteria.map((criterion) => AVOID_CLAUSES[criterion]), "or");
  }

  return READINESS_AVOID_CLAUSES[profile.style.productionReadiness];
}

function buildGuidance(
  profile: StyleProfile,
  focus: CompareContextFocus | null,
): CompareStyleGuidance {
  const { style, fit } = profile;
  const fitLevel = fit?.level ?? "not-evaluated";
  const evaluatedFit = fitLevel !== "not-evaluated" ? fit : null;
  const stance = fitLevel !== "not-evaluated"
    ? FIT_STANCES[fitLevel]
    : READINESS_STANCES[style.productionReadiness];

  const fitOrReadiness: AvoidTrigger = evaluatedFit ? "fit" : "readiness";
  // A selective statement always shares its card with the avoid statement
  // built from the fit-or-readiness trigger, so it reads the same criteria.
  const fitOrReadinessCriteria = getAvoidCriteria(profile, focus, fitOrReadiness);

  const choose = (): CompareGuidanceStatement => ({
    kind: "choose",
    text: `Choose ${style.name} when ${getChooseClause(profile)}.`,
  });
  const selective = (): CompareGuidanceStatement => ({
    kind: "use-selectively",
    text: `Use ${style.name} selectively when ${getSelectiveClause(profile, fitOrReadinessCriteria)}.`,
  });
  const avoid = (trigger: AvoidTrigger): CompareGuidanceStatement => ({
    kind: "avoid-full-system",
    text: `Avoid ${style.name} as the full system when ${getAvoidClause(profile, getAvoidCriteria(profile, focus, trigger))}.`,
  });

  const statements: CompareGuidanceStatement[] = [];

  if (stance === "choose") {
    statements.push(choose());

    if (profile.weaknesses.length > 0) {
      statements.push(avoid("levels"));
    } else if (PARTIAL_READINESS.has(style.productionReadiness)) {
      statements.push(avoid("readiness"));
    }
  } else if (stance === "use-selectively") {
    statements.push(selective(), avoid(fitOrReadiness));
  } else {
    statements.push(avoid(fitOrReadiness));

    if (evaluatedFit?.level === "low") {
      statements.push(selective());
    }
  }

  const needsCare = (cell: CompareCriterionCell) => isCautionCell(cell) || isWeakCell(cell);
  const careCells = profile.cells.filter(needsCare);
  const otherCells = profile.cells.filter((cell) => !needsCare(cell));

  return {
    styleId: style.id,
    styleName: style.name,
    statements,
    basis: evaluatedFit ? "product-fit" : "characteristics",
    reason: evaluatedFit?.reason ?? null,
    conditions: unique([
      ...(evaluatedFit?.conditions ?? []),
      ...careCells.flatMap(({ conditions }) => conditions),
    ]).slice(0, GUIDANCE_DETAIL_LIMIT),
    watchFor: unique([
      ...(evaluatedFit?.risks ?? []),
      ...careCells.flatMap(({ risks }) => risks),
      ...otherCells.flatMap(({ risks }) => risks),
    ]).slice(0, GUIDANCE_DETAIL_LIMIT),
    claimType: "project-inference",
  };
}

/** "more usability and accessibility headroom, lower implementation cost, ..." */
function describeAdvantages(criteria: readonly CoreEvaluationCriterion[]): string {
  const headroom = criteria.filter(isHeadroomCriterion);
  const phrases: string[] = [];

  criteria.forEach((criterion) => {
    if (!isHeadroomCriterion(criterion)) {
      phrases.push(ADVANTAGE_PHRASES[criterion]);
    } else if (criterion === headroom[0]) {
      phrases.push(`more ${joinList(headroom, "and")} headroom`);
    }
  });

  return joinList(phrases, "and");
}

function buildTradeOffs(
  styles: readonly ResearchStyle[],
  rows: ReadonlyMap<CoreEvaluationCriterion, CompareCriterionRow>,
  considered: readonly CoreEvaluationCriterion[],
): CompareTradeOff[] {
  const tradeOffs: CompareTradeOff[] = [];

  styles.forEach((first, firstIndex) => {
    styles.slice(firstIndex + 1).forEach((second, offset) => {
      const secondIndex = firstIndex + 1 + offset;
      const firstLeads: CoreEvaluationCriterion[] = [];
      const secondLeads: CoreEvaluationCriterion[] = [];

      considered.forEach((criterion) => {
        const row = rows.get(criterion);
        const firstCell = row?.cells[firstIndex];
        const secondCell = row?.cells[secondIndex];
        const firstRank = firstCell ? getHeadroomRank(firstCell) : null;
        const secondRank = secondCell ? getHeadroomRank(secondCell) : null;

        if (firstRank === null || secondRank === null || firstRank === secondRank) {
          return;
        }

        (firstRank > secondRank ? firstLeads : secondLeads).push(criterion);
      });

      if (firstLeads.length === 0 && secondLeads.length === 0) {
        return;
      }

      let text: string;

      if (firstLeads.length > 0 && secondLeads.length > 0) {
        text = `${first.name} gives ${describeAdvantages(firstLeads)}; ${second.name} offers ${describeAdvantages(secondLeads)}.`;
      } else if (firstLeads.length > 0) {
        text = `${first.name} gives ${describeAdvantages(firstLeads)} than ${second.name}.`;
      } else {
        text = `${second.name} gives ${describeAdvantages(secondLeads)} than ${first.name}.`;
      }

      tradeOffs.push({
        styleIds: [first.id, second.id],
        criteria: considered.filter((criterion) =>
          firstLeads.includes(criterion) || secondLeads.includes(criterion),
        ),
        text,
        claimType: "project-inference",
      });
    });
  });

  return tradeOffs;
}

function buildNotices(
  styles: readonly ResearchStyle[],
  context: ComparisonContext,
  consideredRows: readonly CompareCriterionRow[],
  tradeOffs: readonly CompareTradeOff[],
): CompareNotice[] {
  const notices: CompareNotice[] = [];

  if (context === "general") {
    notices.push({
      kind: "general-context",
      message:
        "General context compares characteristics only. Choose a product context to see product-fit guidance.",
      styleIds: [],
    });
  }

  const unpublished = styles.filter(({ review }) => review.contentStatus !== "published");

  if (unpublished.length > 0) {
    const names = unpublished.map(
      ({ name, review }) => `${name} (${CONTENT_STATUS_PHRASES[review.contentStatus]})`,
    );

    notices.push({
      kind: "research-draft",
      message: `${unpublished.length === 1 ? "This record is" : "These records are"} not published yet: ${joinList(names, "and")}. Treat ${unpublished.length === 1 ? "its" : "their"} levels as working research, not settled conclusions.`,
      styleIds: unpublished.map(({ id }) => id),
    });
  }

  if (styles.length >= 2 && tradeOffs.length === 0) {
    // The general context shows no product fit, so its guidance rests on readiness instead.
    const matchMessage = context === "general"
      ? "The evaluated levels match on the core criteria, so the difference lies in visual treatment and production readiness."
      : `The evaluated levels match on the ${getComparisonContextName(context)} focus criteria, so the difference lies in visual treatment and product fit.`;

    notices.push({
      kind: "no-trade-offs",
      message: consideredRows.some(({ comparable }) => comparable)
        ? matchMessage
        : "Too few criteria are evaluated for these directions to state trade-offs yet.",
      styleIds: [],
    });
  }

  return notices;
}

/**
 * Builds the contextual comparison for two or three directions. The output
 * explains when to choose each direction; it never ranks them overall.
 */
export function buildComparison(
  styles: readonly ResearchStyle[],
  context: ComparisonContext,
): CompareResult {
  const focus = context === "general" ? null : CONTEXT_FOCUS[context];
  const considered: readonly CoreEvaluationCriterion[] = focus
    ? focus.criteria
    : CORE_EVALUATION_CRITERIA;
  const criteria = CORE_EVALUATION_CRITERIA.map((criterion) =>
    buildCriterionRow(styles, criterion, focus),
  );
  const rows = new Map(criteria.map((row) => [row.criterion, row] as const));
  const fitCells = context === "general"
    ? null
    : styles.map((style) => toProductFitCell(style, context));

  const profiles = styles.map((style, index) =>
    profileStyle(style, index, rows, considered, fitCells?.[index] ?? null),
  );
  const tradeOffs = buildTradeOffs(styles, rows, considered);
  const consideredRows = considered
    .map((criterion) => rows.get(criterion))
    .filter((row): row is CompareCriterionRow => row !== undefined);

  return {
    context,
    contextName: getComparisonContextName(context),
    focus,
    styles: styles.map((style, index) => ({
      id: style.id,
      slug: style.slug,
      name: style.name,
      summary: style.summary,
      characteristics: style.characteristics,
      classifications: style.classifications,
      maturity: style.maturity,
      productionReadiness: style.productionReadiness,
      contentStatus: style.review.contentStatus,
      reviewStatus: style.review.reviewStatus,
      contextFit: fitCells?.[index] ?? null,
    })),
    criteria,
    visualDNA: VISUAL_DNA_DIMENSIONS.map((dimension) =>
      buildVisualDNARow(styles, dimension, focus),
    ),
    productFit: context === "general" || !fitCells
      ? null
      : {
        productType: context,
        contextName: getComparisonContextName(context),
        cells: fitCells,
      },
    guidance: profiles.map((profile) => buildGuidance(profile, focus)),
    tradeOffs,
    missingData: styles
      .map((style, index) => {
        const items: CompareMissingItem[] = criteria
          .filter((row) => row.cells[index]?.isMissing)
          .map((row) => ({ kind: "criterion" as const, criterion: row.criterion }));

        if (context !== "general" && fitCells?.[index]?.isMissing) {
          items.push({ kind: "product-fit", productType: context });
        }

        return { styleId: style.id, styleName: style.name, items };
      })
      .filter(({ items }) => items.length > 0),
    notices: buildNotices(styles, context, consideredRows, tradeOffs),
  };
}
