export const STYLE_CLASSIFICATIONS = [
  "interface-direction",
  "visual-aesthetic",
  "design-language",
  "historical-movement",
  "interface-pattern",
] as const;

export type StyleClassification = (typeof STYLE_CLASSIFICATIONS)[number];

export const STYLE_MATURITIES = [
  "emerging",
  "established",
  "legacy",
  "revived",
  "experimental",
] as const;

export type StyleMaturity = (typeof STYLE_MATURITIES)[number];

export const STYLE_ERAS = [
  "2000s",
  "2010s",
  "2020s",
  "revival",
] as const;

export type StyleEra = (typeof STYLE_ERAS)[number];

export const PRODUCTION_READINESS_LEVELS = [
  "production-ready",
  "production-with-constraints",
  "use-selectively",
  "prototype-only",
  "historical-reference",
] as const;

export type ProductionReadiness =
  (typeof PRODUCTION_READINESS_LEVELS)[number];

export const CONTENT_STATUSES = [
  "draft",
  "under-review",
  "published",
  "incomplete",
  "needs-update",
  "archived",
] as const;

export type ContentStatus = (typeof CONTENT_STATUSES)[number];

export const REVIEW_STATUSES = [
  "not-reviewed",
  "research-reviewed",
  "content-reviewed",
  "implementation-reviewed",
  "approved",
] as const;

export type ReviewStatus = (typeof REVIEW_STATUSES)[number];

export const EVALUATION_CRITERIA = [
  "usability",
  "accessibility",
  "implementation-complexity",
  "scalability",
  "information-density",
  "visual-expression",
  "maintainability",
  "performance-risk",
  "responsive-adaptability",
  "brand-distinctiveness",
] as const;

export type EvaluationCriterion = (typeof EVALUATION_CRITERIA)[number];

export const CORE_EVALUATION_CRITERIA = [
  "usability",
  "accessibility",
  "implementation-complexity",
  "scalability",
  "information-density",
  "visual-expression",
] as const satisfies readonly EvaluationCriterion[];

export type CoreEvaluationCriterion =
  (typeof CORE_EVALUATION_CRITERIA)[number];

/**
 * The four criteria evaluated after the core model (S3-RES-003). Finder reads
 * them directly; Compare keeps its matrix to the six core criteria.
 */
export const EXTENDED_EVALUATION_CRITERIA = [
  "maintainability",
  "performance-risk",
  "responsive-adaptability",
  "brand-distinctiveness",
] as const satisfies readonly EvaluationCriterion[];

export type ExtendedEvaluationCriterion =
  (typeof EXTENDED_EVALUATION_CRITERIA)[number];

/** Criteria measured as a cost on the low-to-very-high scale, where higher reads as worse. */
export const COST_EVALUATION_CRITERIA = [
  "implementation-complexity",
  "performance-risk",
] as const satisfies readonly EvaluationCriterion[];

export type CostEvaluationCriterion = (typeof COST_EVALUATION_CRITERIA)[number];

const COST_CRITERION_SET: ReadonlySet<string> = new Set(COST_EVALUATION_CRITERIA);

export function isCostEvaluationCriterion(criterion: EvaluationCriterion): criterion is CostEvaluationCriterion {
  return COST_CRITERION_SET.has(criterion);
}

export const EVALUATION_LEVELS = [
  "very-strong",
  "strong",
  "moderate",
  "requires-care",
  "weak",
  "not-applicable",
  "not-evaluated",
] as const;

export type EvaluationLevel = (typeof EVALUATION_LEVELS)[number];

export const PRODUCT_FIT_LEVELS = [
  "excellent",
  "high",
  "medium",
  "low",
  "use-selectively",
  "not-recommended",
  "not-evaluated",
] as const;

export type ProductFitLevel = (typeof PRODUCT_FIT_LEVELS)[number];

export const PRODUCT_TYPES = [
  "saas-product",
  "dashboard-admin",
  "marketing-landing",
  "portfolio",
  "ecommerce",
  "documentation",
  "content-platform",
  "consumer-product",
  "enterprise-system",
  "experimental-experience",
] as const;

export type ProductType = (typeof PRODUCT_TYPES)[number];

export const PRODUCT_PLATFORMS = [
  "responsive-web",
  "desktop-web",
  "mobile-web",
  "native-mobile",
  "desktop-application",
  "cross-platform",
] as const;

export type ProductPlatform = (typeof PRODUCT_PLATFORMS)[number];

export const USAGE_CONTEXTS = [
  "frequent-daily-use",
  "long-session",
  "short-session",
  "data-heavy",
  "task-heavy",
  "transactional",
  "content-reading",
  "brand-discovery",
  "accessibility-critical",
] as const;

export type UsageContext = (typeof USAGE_CONTEXTS)[number];

export const VISUAL_DNA_DIMENSIONS = [
  "depth",
  "decoration",
  "density",
  "visual-weight",
  "motion",
  "contrast-dependency",
  "brand-expression",
  "surface-complexity",
] as const;

export type VisualDNADimension = (typeof VISUAL_DNA_DIMENSIONS)[number];

export const DIMENSION_LEVELS = [
  "very-low",
  "low",
  "medium",
  "high",
  "very-high",
] as const;

export type DimensionLevel = (typeof DIMENSION_LEVELS)[number];

export const STYLE_RELATIONSHIP_TYPES = [
  "influenced-by",
  "influenced",
  "reacted-against",
  "related-to",
  "shares-principles-with",
  "often-combined-with",
  "revives",
  "revived-by",
  "evolved-alongside",
] as const;

export type StyleRelationshipType =
  (typeof STYLE_RELATIONSHIP_TYPES)[number];

export const CLAIM_TYPES = [
  "documented-fact",
  "production-observation",
  "historical-interpretation",
  "project-inference",
  "implementation-choice",
] as const;

export type ClaimType = (typeof CLAIM_TYPES)[number];

export const RESEARCH_SOURCE_TYPES = [
  "official-documentation",
  "design-system-documentation",
  "production-reference",
  "historical-source",
  "academic-source",
  "industry-analysis",
  "community-source",
] as const;

export type ResearchSourceType = (typeof RESEARCH_SOURCE_TYPES)[number];

export const EVIDENCE_STRENGTHS = [
  "primary",
  "corroborated",
  "observational",
  "interpretive",
  "insufficient",
] as const;

export type EvidenceStrength = (typeof EVIDENCE_STRENGTHS)[number];

export const COMPLEXITY_LEVELS = [
  "low",
  "medium",
  "high",
  "very-high",
] as const;

export type ComplexityLevel = (typeof COMPLEXITY_LEVELS)[number];

export const RISK_TYPES = [
  "accessibility",
  "usability",
  "performance",
  "maintainability",
  "scalability",
  "responsive",
  "visual-noise",
  "brand-genericity",
] as const;

export type RiskType = (typeof RISK_TYPES)[number];

export const RISK_SEVERITIES = [
  "low",
  "medium",
  "high",
  "critical",
] as const;

export type RiskSeverity = (typeof RISK_SEVERITIES)[number];

export const COMPARISON_CONTEXTS = [
  "general",
  ...PRODUCT_TYPES,
] as const;

/** `general` compares characteristics only; product-fit claims need a ProductType. */
export type ComparisonContext = (typeof COMPARISON_CONTEXTS)[number];

export const RECOMMENDATION_LEVELS = [
  "very-strong-fit",
  "strong-fit",
  "conditional-fit",
  "use-selectively",
  "low-fit",
] as const;

export type RecommendationLevel = (typeof RECOMMENDATION_LEVELS)[number];

/** Finder step 3: what matters most, at most MAX_FINDER_PRIORITIES of them. */
export const FINDER_PRIORITIES = [
  "accessibility",
  "information-density",
  "brand-expression",
  "visual-impact",
  "scalability",
  "fast-implementation",
  "long-term-maintainability",
] as const;

export type FinderPriority = (typeof FINDER_PRIORITIES)[number];

export const MAX_FINDER_PRIORITIES = 3;

/** Finder step 4: conditions that can turn a style's weak signal into a typed risk. */
export const FINDER_CONSTRAINTS = [
  "accessibility-critical",
  "data-heavy",
  "low-end-devices",
  "complex-responsive",
  "strict-brand-guidelines",
  "small-development-team",
] as const;

export type FinderConstraint = (typeof FINDER_CONSTRAINTS)[number];

export const SPEC3_VOCABULARIES = {
  styleClassification: STYLE_CLASSIFICATIONS,
  styleMaturity: STYLE_MATURITIES,
  styleEra: STYLE_ERAS,
  productionReadiness: PRODUCTION_READINESS_LEVELS,
  contentStatus: CONTENT_STATUSES,
  reviewStatus: REVIEW_STATUSES,
  evaluationCriterion: EVALUATION_CRITERIA,
  evaluationLevel: EVALUATION_LEVELS,
  productFitLevel: PRODUCT_FIT_LEVELS,
  productType: PRODUCT_TYPES,
  productPlatform: PRODUCT_PLATFORMS,
  usageContext: USAGE_CONTEXTS,
  visualDnaDimension: VISUAL_DNA_DIMENSIONS,
  dimensionLevel: DIMENSION_LEVELS,
  styleRelationshipType: STYLE_RELATIONSHIP_TYPES,
  claimType: CLAIM_TYPES,
  researchSourceType: RESEARCH_SOURCE_TYPES,
  evidenceStrength: EVIDENCE_STRENGTHS,
  complexityLevel: COMPLEXITY_LEVELS,
  riskType: RISK_TYPES,
  riskSeverity: RISK_SEVERITIES,
  comparisonContext: COMPARISON_CONTEXTS,
  recommendationLevel: RECOMMENDATION_LEVELS,
} as const;

export type VocabularyName = keyof typeof SPEC3_VOCABULARIES;

export type VocabularyValue<Name extends VocabularyName> =
  (typeof SPEC3_VOCABULARIES)[Name][number];

export function isVocabularyValue<Name extends VocabularyName>(
  vocabulary: Name,
  value: unknown,
): value is VocabularyValue<Name> {
  if (typeof value !== "string") {
    return false;
  }

  return (SPEC3_VOCABULARIES[vocabulary] as readonly string[]).includes(value);
}

export class VocabularyValidationError extends Error {
  readonly code = "invalid-vocabulary-value";

  constructor(
    readonly vocabulary: VocabularyName,
    readonly received: unknown,
  ) {
    super(
      `Invalid ${vocabulary} value: ${String(received)}. Expected one of: ` +
        SPEC3_VOCABULARIES[vocabulary].join(", "),
    );
    this.name = "VocabularyValidationError";
  }
}

export function assertVocabularyValue<Name extends VocabularyName>(
  vocabulary: Name,
  value: unknown,
): asserts value is VocabularyValue<Name> {
  if (!isVocabularyValue(vocabulary, value)) {
    throw new VocabularyValidationError(vocabulary, value);
  }
}
