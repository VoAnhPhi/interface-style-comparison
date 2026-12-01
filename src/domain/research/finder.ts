import { CONTEXT_FOCUS, getHeadroomRank } from "./compareInterpretation";
import { PRODUCT_CONTEXTS } from "./context";
import type { ProductFit } from "./evaluation";
import { getResearchStatusLabel, type ResearchStatusLabel } from "./researchStatus";
import type { ResearchStyle } from "./style";
import {
  type ClaimType,
  type ComplexityLevel,
  type CostEvaluationCriterion,
  type DimensionLevel,
  type EvaluationCriterion,
  type EvaluationLevel,
  type FinderConstraint,
  type FinderPriority,
  type ProductFitLevel,
  type ProductType,
  type RecommendationLevel,
  type RiskSeverity,
  type RiskType,
  type UsageContext,
  type VisualDNADimension,
  DIMENSION_LEVELS,
  EVALUATION_CRITERIA,
  FINDER_CONSTRAINTS,
  FINDER_PRIORITIES,
  MAX_FINDER_PRIORITIES,
  PRODUCT_TYPES,
  RECOMMENDATION_LEVELS,
  USAGE_CONTEXTS,
  isCostEvaluationCriterion,
} from "./vocabulary";

/*
 * Finder matches a product need to directions (docs/product/spec-3/FINDER_RULES.md).
 * The ordinals, weights, and penalties below order candidates inside this
 * module only: no result type carries a number, so none can reach the page.
 */

/** The complete answers the matcher and the AI advisor both take. */
export type FinderAnswers = {
  productType: ProductType;
  usageContexts: readonly UsageContext[];
  priorities: readonly FinderPriority[];
  constraints: readonly FinderConstraint[];
};

/** Mobile is a platform, not a product type. It adds a responsive note and never changes the matching. */
export const FINDER_PLATFORMS = ["mobile-web", "native-mobile"] as const;

export type FinderPlatform = (typeof FINDER_PLATFORMS)[number];

/** One level read from a record, with the record's own reason. */
export type FinderSignal =
  | { kind: "evaluation"; criterion: Exclude<EvaluationCriterion, CostEvaluationCriterion>; level: EvaluationLevel; reason: string; claimType: ClaimType }
  | { kind: "cost"; criterion: CostEvaluationCriterion; level: ComplexityLevel; reason: string; claimType: ClaimType }
  | { kind: "visual-dna"; dimension: VisualDNADimension; level: DimensionLevel; reason: string; claimType: ClaimType };

export type FinderReason = {
  /** Product fit, or the priority whose evaluation supports the direction. */
  source: "product-fit" | FinderPriority;
  text: string;
  claimType: ClaimType;
};

export type FinderPriorityMatch = {
  priority: FinderPriority;
  signals: readonly FinderSignal[];
};

export type FinderUsageConflict = {
  usageContext: UsageContext;
  signals: readonly FinderSignal[];
};

export type FinderRisk = {
  constraint: FinderConstraint;
  riskType: RiskType;
  severity: RiskSeverity;
  /** When the risk applies. */
  condition: string;
  signals: readonly FinderSignal[];
};

/** How a direction differs from another one, across all ten criteria. */
export type FinderRelation = {
  styleId: string;
  slug: string;
  name: string;
  level: RecommendationLevel;
  /** Criteria the recommended direction leads on. */
  gains: readonly EvaluationCriterion[];
  /** Criteria the other direction leads on: what choosing this one gives up. */
  givesUp: readonly EvaluationCriterion[];
};

/** A record the result skipped because the research has not evaluated it. */
export type FinderMissingData = {
  styleId: string;
  styleName: string;
  item:
    | { kind: "criterion"; criterion: EvaluationCriterion }
    | { kind: "product-fit"; productType: ProductType };
};

export type FinderRecommendation = {
  styleId: string;
  slug: string;
  name: string;
  level: RecommendationLevel;
  productFit: ProductFitLevel;
  researchStatus: ResearchStatusLabel;
  reasons: readonly FinderReason[];
  fitsWhere: readonly string[];
  /** What must hold for the product fit to hold. */
  conditions: readonly string[];
  /** Risks the product-fit record names for this product, whatever the constraints. */
  watchFor: readonly string[];
  priorities: readonly FinderPriorityMatch[];
  usageConflicts: readonly FinderUsageConflict[];
  /** Risks the chosen constraints raise. */
  risks: readonly FinderRisk[];
  tradeOff: FinderRelation | null;
  alternative: FinderRelation | null;
  /** The responsive-adaptability level, read only when a mobile platform is chosen. */
  responsive: FinderSignal | null;
  missingData: readonly FinderMissingData[];
};

export type FinderExclusion = {
  styleId: string;
  slug: string;
  name: string;
  researchStatus: ResearchStatusLabel;
  reason: string;
  claimType: ClaimType;
};

export type FinderResult = {
  answers: FinderAnswers;
  /** Directions that can carry the full system. */
  recommendations: readonly FinderRecommendation[];
  /** Directions for selected surfaces only; never part of the main list. */
  selective: readonly FinderRecommendation[];
  /** Low fit: shown only as explained alternatives. */
  lowFit: readonly FinderRecommendation[];
  notRecommended: readonly FinderExclusion[];
  /** Everything skipped because the research has not evaluated it. */
  missingData: readonly FinderMissingData[];
  /** Two or three slugs for the Compare handoff. */
  compareSlugs: readonly string[];
};

type SignalRef =
  | { criterion: EvaluationCriterion }
  | { dimension: VisualDNADimension };

type SignalTrigger = SignalRef & { levels: readonly string[] };

const NEEDS_CARE: readonly EvaluationLevel[] = ["requires-care", "weak"];
const HIGH_COST: readonly ComplexityLevel[] = ["high", "very-high"];

const PRIORITY_SIGNALS: Readonly<Record<FinderPriority, readonly SignalRef[]>> = {
  accessibility: [{ criterion: "accessibility" }],
  "information-density": [{ criterion: "information-density" }, { dimension: "density" }],
  "brand-expression": [{ dimension: "brand-expression" }, { criterion: "visual-expression" }],
  "visual-impact": [{ criterion: "visual-expression" }, { dimension: "decoration" }],
  scalability: [{ criterion: "scalability" }],
  "fast-implementation": [{ criterion: "implementation-complexity" }],
  "long-term-maintainability": [{ criterion: "maintainability" }],
};

/**
 * When a usage context contradicts a direction. The records' fit conditions are
 * prose, which cannot be matched reliably, so each usage reads the evaluated
 * criteria that it depends on.
 */
const USAGE_CONFLICTS: Readonly<Record<UsageContext, readonly SignalTrigger[]>> = {
  "frequent-daily-use": [{ criterion: "usability", levels: NEEDS_CARE }],
  "long-session": [{ criterion: "usability", levels: NEEDS_CARE }],
  "short-session": [{ criterion: "usability", levels: NEEDS_CARE }],
  "data-heavy": [{ criterion: "information-density", levels: NEEDS_CARE }],
  "task-heavy": [{ criterion: "usability", levels: NEEDS_CARE }],
  transactional: [
    { criterion: "usability", levels: NEEDS_CARE },
    { criterion: "accessibility", levels: NEEDS_CARE },
  ],
  "content-reading": [{ criterion: "accessibility", levels: NEEDS_CARE }],
  "brand-discovery": [{ criterion: "visual-expression", levels: NEEDS_CARE }],
  "accessibility-critical": [{ criterion: "accessibility", levels: NEEDS_CARE }],
};

type ConstraintRule = {
  riskType: RiskType;
  severity: RiskSeverity;
  condition: string;
  triggers: readonly SignalTrigger[];
};

/** Any one trigger raises the risk. */
const CONSTRAINT_RULES: Readonly<Record<FinderConstraint, ConstraintRule>> = {
  "accessibility-critical": {
    riskType: "accessibility",
    severity: "critical",
    condition: "Applies because accessibility is critical to the product.",
    triggers: [
      { criterion: "accessibility", levels: NEEDS_CARE },
      { dimension: "contrast-dependency", levels: ["high", "very-high"] },
    ],
  },
  "data-heavy": {
    riskType: "usability",
    severity: "high",
    condition: "Applies because screens carry dense data.",
    triggers: [
      { criterion: "information-density", levels: NEEDS_CARE },
      { dimension: "density", levels: ["very-low", "low"] },
    ],
  },
  "low-end-devices": {
    riskType: "performance",
    severity: "high",
    condition: "Applies because people use low-end devices.",
    triggers: [{ criterion: "performance-risk", levels: HIGH_COST }],
  },
  "complex-responsive": {
    riskType: "responsive",
    severity: "medium",
    condition: "Applies because the layout must work across many screen sizes.",
    triggers: [{ criterion: "responsive-adaptability", levels: NEEDS_CARE }],
  },
  "strict-brand-guidelines": {
    riskType: "visual-noise",
    severity: "medium",
    condition: "Applies because strict brand guidelines compete with the direction's own identity.",
    triggers: [{ dimension: "decoration", levels: ["very-high"] }],
  },
  "small-development-team": {
    riskType: "maintainability",
    severity: "high",
    condition: "Applies because a small team has to build and maintain it.",
    triggers: [
      { criterion: "maintainability", levels: NEEDS_CARE },
      { criterion: "implementation-complexity", levels: HIGH_COST },
    ],
  },
};

const FIT_ORDINALS: Readonly<Record<ProductFitLevel, number | null>> = {
  excellent: 4,
  high: 3,
  medium: 2,
  "use-selectively": 1,
  low: 0,
  "not-recommended": null,
  "not-evaluated": null,
};

const EVALUATION_ORDINALS: Readonly<Record<EvaluationLevel, number | null>> = {
  "very-strong": 4,
  strong: 3,
  moderate: 2,
  "requires-care": 1,
  weak: 0,
  "not-applicable": null,
  "not-evaluated": null,
};

/** Inverted: a lower cost reads as better. */
const COST_ORDINALS: Readonly<Record<ComplexityLevel, number>> = {
  low: 4,
  medium: 3,
  high: 1,
  "very-high": 0,
};

const MAX_ORDINAL = 4;
/** A priority at this ordinal or above is a reason to consider the direction. */
const SUPPORTED_ORDINAL = 3;

const WEIGHTS = { fit: 0.4, priority: 0.3, usage: 0.15, constraint: 0.15 } as const;

const RISK_PENALTIES: Readonly<Record<RiskSeverity, number>> = {
  low: 0.25,
  medium: 0.5,
  high: 1,
  critical: 1.5,
};

const COMPARE_HANDOFF_MIN = 2;
const COMPARE_HANDOFF_MAX = 3;

function readSignal(style: ResearchStyle, ref: SignalRef): FinderSignal {
  if ("dimension" in ref) {
    const { level, reason, claimId } = style.visualDNA[ref.dimension];
    const claimType = style.claims.find(({ id }) => id === claimId)?.claimType ?? "project-inference";

    return { kind: "visual-dna", dimension: ref.dimension, level, reason, claimType };
  }

  const all = { ...style.evaluations, ...style.extendedEvaluations };
  const { level, reason, claimType } = all[ref.criterion];

  return isCostEvaluationCriterion(ref.criterion)
    ? { kind: "cost", criterion: ref.criterion, level: level as ComplexityLevel, reason, claimType }
    : {
      kind: "evaluation",
      criterion: ref.criterion as Exclude<EvaluationCriterion, CostEvaluationCriterion>,
      level: level as EvaluationLevel,
      reason,
      claimType,
    };
}

/** Null when the record has no level to read: not evaluated, or not applicable. */
function getOrdinal(signal: FinderSignal): number | null {
  if (signal.kind === "cost") return COST_ORDINALS[signal.level];
  if (signal.kind === "visual-dna") return DIMENSION_LEVELS.indexOf(signal.level);
  return EVALUATION_ORDINALS[signal.level];
}

/** Costs and Visual DNA always have a level; only a qualitative evaluation can be missing. */
function isMissing(signal: FinderSignal): signal is Extract<FinderSignal, { kind: "evaluation" }> {
  return signal.level === "not-evaluated";
}

function mean(values: readonly number[]): number | null {
  return values.length > 0 ? values.reduce((total, value) => total + value, 0) / values.length : null;
}

function getSignalMean(signals: readonly FinderSignal[]): number | null {
  return mean(signals.map(getOrdinal).filter((ordinal): ordinal is number => ordinal !== null));
}

type TriggerCheck = {
  /** False when no trigger has a level to read, so the check says nothing either way. */
  assessed: boolean;
  triggered: FinderSignal[];
};

type Candidate = {
  style: ResearchStyle;
  fit: ProductFit;
  level: RecommendationLevel;
  priorities: FinderPriorityMatch[];
  usageConflicts: FinderUsageConflict[];
  risks: FinderRisk[];
  missingData: FinderMissingData[];
  /** Orders candidates that share a level. Never leaves this module. */
  order: number;
};

/**
 * Product fit sets the level; the risks the constraints raise can only lower
 * it. Null means the style cannot be recommended for this product.
 */
function getLevel(fit: ProductFitLevel, risks: readonly FinderRisk[]): RecommendationLevel | null {
  switch (fit) {
    case "excellent":
    case "high": {
      const critical = risks.some(({ severity }) => severity === "critical");
      const highCount = risks.filter(({ severity }) => severity === "high").length;

      if (critical || highCount > 1) return "conditional-fit";
      return fit === "excellent" && highCount === 0 ? "very-strong-fit" : "strong-fit";
    }
    case "medium":
      return "conditional-fit";
    case "use-selectively":
      return "use-selectively";
    case "low":
      return "low-fit";
    case "not-recommended":
    case "not-evaluated":
      return null;
  }
}

function assess(style: ResearchStyle, fit: ProductFit, answers: FinderAnswers): Candidate | null {
  const missingCriteria = new Set<EvaluationCriterion>();

  const read = (ref: SignalRef): FinderSignal => {
    const signal = readSignal(style, ref);
    if (isMissing(signal)) missingCriteria.add(signal.criterion);
    return signal;
  };
  const check = (triggers: readonly SignalTrigger[]): TriggerCheck => {
    const readings = triggers.map((trigger) => ({ signal: read(trigger), levels: trigger.levels }));

    return {
      assessed: readings.some(({ signal }) => getOrdinal(signal) !== null),
      triggered: readings.filter(({ signal, levels }) => levels.includes(signal.level)).map(({ signal }) => signal),
    };
  };

  const priorities = answers.priorities.map((priority) => ({
    priority,
    signals: PRIORITY_SIGNALS[priority].map(read),
  }));
  const usageChecks = answers.usageContexts.map((usageContext) => ({
    usageContext,
    ...check(USAGE_CONFLICTS[usageContext]),
  }));
  const constraintChecks = answers.constraints.map((constraint) => ({
    constraint,
    ...check(CONSTRAINT_RULES[constraint].triggers),
  }));
  const usageConflicts = usageChecks
    .filter(({ triggered }) => triggered.length > 0)
    .map(({ usageContext, triggered }) => ({ usageContext, signals: triggered }));
  const risks = constraintChecks
    .filter(({ triggered }) => triggered.length > 0)
    .map(({ constraint, triggered }): FinderRisk => {
      const { riskType, severity, condition } = CONSTRAINT_RULES[constraint];
      return { constraint, riskType, severity, condition, signals: triggered };
    });

  const level = getLevel(fit.level, risks);
  const fitOrdinal = FIT_ORDINALS[fit.level];
  if (level === null || fitOrdinal === null) return null;

  // Share of the assessed checks that raise no conflict, on the ordinal scale.
  const toClearShare = (checks: readonly TriggerCheck[]): number | null => mean(
    checks.filter(({ assessed }) => assessed).map(({ triggered }) => (triggered.length === 0 ? MAX_ORDINAL : 0)),
  );
  const components = [
    { weight: WEIGHTS.fit, chosen: true, value: fitOrdinal },
    {
      weight: WEIGHTS.priority,
      chosen: priorities.length > 0,
      value: mean(priorities
        .map(({ signals }) => getSignalMean(signals))
        .filter((value): value is number => value !== null)),
    },
    { weight: WEIGHTS.usage, chosen: usageChecks.length > 0, value: toClearShare(usageChecks) },
    { weight: WEIGHTS.constraint, chosen: constraintChecks.length > 0, value: toClearShare(constraintChecks) },
  ].filter(({ chosen }) => chosen);
  // A component the research cannot assess is left out and the rest are scaled
  // up to the same total, so missing research neither helps nor hurts. With
  // complete data the scale is 1 and this is the plain weighted sum.
  const known = components.flatMap(({ weight, value }) => (value === null ? [] : [{ weight, value }]));
  const totalWeight = components.reduce((total, { weight }) => total + weight, 0);
  const knownWeight = known.reduce((total, { weight }) => total + weight, 0);
  const weighted = known.reduce((total, { weight, value }) => total + weight * value, 0) * (totalWeight / knownWeight);
  const penalty = risks.reduce((total, { severity }) => total + RISK_PENALTIES[severity], 0);

  return {
    style,
    fit,
    level,
    priorities,
    usageConflicts,
    risks,
    missingData: [...missingCriteria].map((criterion) => ({
      styleId: style.id,
      styleName: style.name,
      item: { kind: "criterion", criterion },
    })),
    order: weighted - penalty,
  };
}

function getCriterionRank(style: ResearchStyle, criterion: EvaluationCriterion): number | null {
  const signal = readSignal(style, { criterion });

  if (signal.kind === "cost") return getHeadroomRank({ kind: "complexity", level: signal.level });
  return signal.kind === "evaluation" ? getHeadroomRank({ kind: "evaluation", level: signal.level }) : null;
}

/** Chosen priorities first, then the product's focus criteria, then the rest, so the most relevant differences read first. */
function orderCriteria({ priorities, productType }: FinderAnswers): readonly EvaluationCriterion[] {
  const chosen = priorities.flatMap((priority) =>
    PRIORITY_SIGNALS[priority].flatMap((ref) => ("criterion" in ref ? [ref.criterion] : [])));

  return [...new Set([...chosen, ...CONTEXT_FOCUS[productType].criteria, ...EVALUATION_CRITERIA])];
}

function relate(from: Candidate, to: Candidate, criteria: readonly EvaluationCriterion[]): FinderRelation {
  const gains: EvaluationCriterion[] = [];
  const givesUp: EvaluationCriterion[] = [];

  criteria.forEach((criterion) => {
    const own = getCriterionRank(from.style, criterion);
    const other = getCriterionRank(to.style, criterion);

    if (own === null || other === null || own === other) return;
    (own > other ? gains : givesUp).push(criterion);
  });

  const { id, slug, name } = to.style;
  return { styleId: id, slug, name, level: to.level, gains, givesUp };
}

/**
 * The first other direction with a different trade-off: one that leads where
 * the already shown trade-off does not. Failing that, one that leads somewhere
 * and differs in what it gains, then any that leads somewhere.
 */
function pickAlternative(
  relations: readonly FinderRelation[],
  tradeOff: FinderRelation | null,
): FinderRelation | null {
  const others = relations.filter(({ styleId }) => styleId !== tradeOff?.styleId);

  return others.find(({ givesUp }) => givesUp.some((criterion) => !tradeOff?.givesUp.includes(criterion)))
    ?? others.find(({ gains, givesUp }) => givesUp.length > 0 && !(
      tradeOff && sameValues(gains, tradeOff.gains) && sameValues(givesUp, tradeOff.givesUp)
    ))
    ?? others.find(({ givesUp }) => givesUp.length > 0)
    ?? others[0]
    ?? null;
}

/**
 * Matches the answers to the research records. The result explains each
 * direction; order only breaks ties between directions that share a level.
 */
export function findDirections(
  styles: readonly ResearchStyle[],
  answers: FinderAnswers,
  platform: FinderPlatform | null = null,
): FinderResult {
  const { productType } = answers;
  const candidates: Candidate[] = [];
  const notRecommended: FinderExclusion[] = [];
  const missingFits: FinderMissingData[] = [];

  styles.forEach((style) => {
    const fit = style.productFit.find((entry) => entry.productType === productType);

    if (!fit || fit.level === "not-evaluated") {
      missingFits.push({ styleId: style.id, styleName: style.name, item: { kind: "product-fit", productType } });
      return;
    }

    const candidate = assess(style, fit, answers);

    if (candidate) {
      candidates.push(candidate);
    } else {
      notRecommended.push({
        styleId: style.id,
        slug: style.slug,
        name: style.name,
        researchStatus: getResearchStatusLabel(style.review),
        reason: fit.reason,
        claimType: fit.claimType,
      });
    }
  });

  // The level comes first; the weights only order directions inside one level.
  // Array sort is stable, so equal directions keep the catalog order.
  candidates.sort((first, second) =>
    RECOMMENDATION_LEVELS.indexOf(first.level) - RECOMMENDATION_LEVELS.indexOf(second.level)
    || second.order - first.order);

  const main = candidates.filter(({ level }) => level !== "use-selectively" && level !== "low-fit");
  const selective = candidates.filter(({ level }) => level === "use-selectively");
  const lowFit = candidates.filter(({ level }) => level === "low-fit");

  const criteria = orderCriteria(answers);

  const toRecommendation = (candidate: Candidate): FinderRecommendation => {
    const { style, fit, level, priorities, usageConflicts, risks, missingData } = candidate;
    const mainIndex = main.indexOf(candidate);
    // The next direction in the main list, or the one before for the last.
    // Selective and low-fit directions are read against the first main one.
    const next = mainIndex === -1 ? main[0] : main[mainIndex + 1] ?? main[mainIndex - 1] ?? lowFit[0] ?? selective[0];
    const tradeOff = next ? relate(candidate, next, criteria) : null;
    // An alternative has to be able to carry the full system, so selective directions are never offered.
    const alternatives = mainIndex === -1 ? main : [...main, ...lowFit];
    const supported = priorities.flatMap(({ priority, signals }): FinderReason[] => {
      const value = getSignalMean(signals);
      const evaluation = signals.find(({ kind }) => kind !== "visual-dna");

      return value !== null && value >= SUPPORTED_ORDINAL && evaluation && !isMissing(evaluation)
        ? [{ source: priority, text: evaluation.reason, claimType: evaluation.claimType }]
        : [];
    });

    return {
      styleId: style.id,
      slug: style.slug,
      name: style.name,
      level,
      productFit: fit.level,
      researchStatus: getResearchStatusLabel(style.review),
      reasons: [{ source: "product-fit", text: fit.reason, claimType: fit.claimType }, ...supported],
      fitsWhere: fit.strengths,
      conditions: fit.conditions,
      watchFor: fit.risks,
      priorities,
      usageConflicts,
      risks,
      tradeOff,
      alternative: pickAlternative(
        alternatives.filter((other) => other !== candidate).map((other) => relate(candidate, other, criteria)),
        tradeOff,
      ),
      responsive: platform ? readSignal(style, { criterion: "responsive-adaptability" }) : null,
      missingData,
    };
  };

  const handoff = main.length >= COMPARE_HANDOFF_MIN
    ? main.slice(0, COMPARE_HANDOFF_MAX)
    : [...main, ...lowFit, ...selective].slice(0, COMPARE_HANDOFF_MIN);

  return {
    answers,
    recommendations: main.map(toRecommendation),
    selective: selective.map(toRecommendation),
    lowFit: lowFit.map(toRecommendation),
    notRecommended,
    missingData: [...missingFits, ...candidates.flatMap(({ missingData }) => missingData)],
    compareSlugs: handoff.map(({ style }) => style.slug),
  };
}

/** The usage contexts a product type starts with; the reader can change them. */
export function getUsageHints(productType: ProductType): readonly UsageContext[] {
  return PRODUCT_CONTEXTS.find(({ id }) => id === productType)?.usageContextHints ?? [];
}

const PRODUCT_PARAM = "product";
const PLATFORM_PARAM = "platform";
const USAGE_PARAM = "usage";
const PRIORITIES_PARAM = "priorities";
const CONSTRAINTS_PARAM = "constraints";
const DEPENDENT_PARAMS = [PLATFORM_PARAM, USAGE_PARAM, PRIORITIES_PARAM, CONSTRAINTS_PARAM] as const;
/** Written when the reader cleared every usage context; a missing parameter means the hints. */
const NO_USAGE = "none";

export type FinderQueryState = {
  answers: FinderAnswers;
  platform: FinderPlatform | null;
};

export type FinderQueryRejection = {
  /** `needs-product`: the parameter only means something once a product type is known. */
  reason: "invalid" | "over-limit" | "needs-product";
  param: string;
  value: string;
};

export type ParsedFinderQuery = {
  /** Null until a supported product type is chosen. */
  state: FinderQueryState | null;
  rejections: FinderQueryRejection[];
  /** The single URL shape for this state; empty without a product type. */
  canonicalSearch: string;
};

function findValue<Value extends string>(values: readonly Value[], token: string): Value | undefined {
  return values.find((value) => value === token);
}

function sameValues(first: readonly string[], second: readonly string[]): boolean {
  return first.length === second.length && first.every((value) => second.includes(value));
}

function readTokens(params: URLSearchParams, param: string): string[] {
  return params.getAll(param)
    .flatMap((value) => value.split(","))
    .map((value) => value.trim().toLowerCase())
    .filter((value) => value.length > 0);
}

/**
 * Writes the canonical Finder query. Lists follow the vocabulary order, and
 * `usage` is left out while it matches the product type's own hints.
 */
export function serializeFinderQuery({ answers, platform }: FinderQueryState): string {
  const { productType, usageContexts, priorities, constraints } = answers;
  const parts = [`${PRODUCT_PARAM}=${productType}`];
  const addList = <Value extends string>(param: string, vocabulary: readonly Value[], values: readonly Value[]) => {
    if (values.length > 0) parts.push(`${param}=${vocabulary.filter((value) => values.includes(value)).join(",")}`);
  };

  if (platform) parts.push(`${PLATFORM_PARAM}=${platform}`);
  if (!sameValues(usageContexts, getUsageHints(productType))) {
    if (usageContexts.length === 0) parts.push(`${USAGE_PARAM}=${NO_USAGE}`);
    else addList(USAGE_PARAM, USAGE_CONTEXTS, usageContexts);
  }
  addList(PRIORITIES_PARAM, FINDER_PRIORITIES, priorities);
  addList(CONSTRAINTS_PARAM, FINDER_CONSTRAINTS, constraints);

  return `?${parts.join("&")}`;
}

/**
 * Reads `/finder` query state. Unsupported values and priorities over the
 * limit are reported as rejections; repeated values collapse silently because
 * every list is a set.
 */
export function parseFinderQuery(search: string): ParsedFinderQuery {
  const params = new URLSearchParams(search);
  const rejections: FinderQueryRejection[] = [];
  const productTokens = readTokens(params, PRODUCT_PARAM);
  const productType = findValue(PRODUCT_TYPES, productTokens[0] ?? "");

  productTokens.slice(productType ? 1 : 0).forEach((value) => {
    if (value !== productType) rejections.push({ reason: "invalid", param: PRODUCT_PARAM, value });
  });

  if (!productType) {
    DEPENDENT_PARAMS.forEach((param) => {
      const value = readTokens(params, param).join(",");
      if (value) rejections.push({ reason: "needs-product", param, value });
    });

    return { state: null, rejections, canonicalSearch: "" };
  }

  const readList = <Value extends string>(param: string, vocabulary: readonly Value[], limit = Infinity): Value[] => {
    const accepted: Value[] = [];

    readTokens(params, param).forEach((token) => {
      const value = findValue(vocabulary, token);

      if (!value) {
        // "none" is only meaningful on its own, where the caller reads it.
        if (param !== USAGE_PARAM || token !== NO_USAGE) rejections.push({ reason: "invalid", param, value: token });
      } else if (!accepted.includes(value)) {
        if (accepted.length < limit) accepted.push(value);
        else rejections.push({ reason: "over-limit", param, value: token });
      }
    });

    return vocabulary.filter((value) => accepted.includes(value));
  };

  const usageTokens = readTokens(params, USAGE_PARAM);
  const usage = readList(USAGE_PARAM, USAGE_CONTEXTS);
  const platforms = readList(PLATFORM_PARAM, FINDER_PLATFORMS, 1);
  const state: FinderQueryState = {
    answers: {
      productType,
      // Only an explicit "none" clears the hints; a list of unsupported values falls back to them.
      usageContexts: usage.length > 0 || usageTokens.includes(NO_USAGE) ? usage : [...getUsageHints(productType)],
      priorities: readList(PRIORITIES_PARAM, FINDER_PRIORITIES, MAX_FINDER_PRIORITIES),
      constraints: readList(CONSTRAINTS_PARAM, FINDER_CONSTRAINTS),
    },
    platform: platforms[0] ?? null,
  };

  return { state, rejections, canonicalSearch: serializeFinderQuery(state) };
}

/** Choosing another product type starts from its own usage hints and keeps the rest. */
export function withProductType(current: FinderQueryState | null, productType: ProductType): FinderQueryState {
  return {
    answers: {
      productType,
      usageContexts: [...getUsageHints(productType)],
      priorities: current?.answers.priorities ?? [],
      constraints: current?.answers.constraints ?? [],
    },
    platform: current?.platform ?? null,
  };
}
