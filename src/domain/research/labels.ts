import { PRODUCT_CONTEXTS } from "./context";
import type {
  ClaimType,
  ComplexityLevel,
  ContentStatus,
  EvaluationCriterion,
  EvaluationLevel,
  EvidenceStrength,
  FinderConstraint,
  FinderPriority,
  ProductFitLevel,
  ProductionReadiness,
  ProductType,
  RecommendationLevel,
  ResearchSourceType,
  ReviewStatus,
  RiskSeverity,
  RiskType,
  StyleRelationshipType,
  UsageContext,
  VisualDNADimension,
} from "./vocabulary";

/**
 * Display labels for the controlled vocabularies. Every page reads these so a
 * value is named the same way in the dossier, Compare, Evolution, and the
 * decision guide. Methodology owns the definitions behind each label.
 */
export const CRITERION_LABELS: Record<EvaluationCriterion, string> = {
  usability: "Usability",
  accessibility: "Accessibility",
  "implementation-complexity": "Implementation complexity",
  scalability: "Scalability",
  "information-density": "Information density",
  "visual-expression": "Visual expression",
  maintainability: "Maintainability",
  "performance-risk": "Performance risk",
  "responsive-adaptability": "Responsive adaptability",
  "brand-distinctiveness": "Brand distinctiveness",
};

export const VISUAL_DNA_LABELS: Record<VisualDNADimension, string> = {
  depth: "Depth",
  decoration: "Decoration",
  density: "Density",
  "visual-weight": "Visual weight",
  motion: "Motion",
  "contrast-dependency": "Contrast dependency",
  "brand-expression": "Brand expression",
  "surface-complexity": "Surface complexity",
};

export const EVALUATION_LEVEL_LABELS: Record<EvaluationLevel, string> = {
  "very-strong": "Very strong",
  strong: "Strong",
  moderate: "Moderate",
  "requires-care": "Requires care",
  weak: "Weak",
  "not-applicable": "Not applicable",
  "not-evaluated": "Not evaluated",
};

export const COMPLEXITY_LEVEL_LABELS: Record<ComplexityLevel, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
  "very-high": "Very high",
};

export const PRODUCT_FIT_LEVEL_LABELS: Record<ProductFitLevel, string> = {
  excellent: "Excellent fit",
  high: "High fit",
  medium: "Medium fit",
  low: "Low fit",
  "use-selectively": "Use selectively",
  "not-recommended": "Not recommended",
  "not-evaluated": "Not evaluated",
};

export const PRODUCTION_READINESS_LABELS: Record<ProductionReadiness, string> = {
  "production-ready": "Production ready",
  "production-with-constraints": "Production with constraints",
  "use-selectively": "Use selectively",
  "prototype-only": "Prototype only",
  "historical-reference": "Historical reference",
};

export const CONTENT_STATUS_LABELS: Record<ContentStatus, string> = {
  draft: "Draft",
  "under-review": "Under review",
  published: "Published",
  incomplete: "Incomplete",
  "needs-update": "Needs update",
  archived: "Archived",
};

export const REVIEW_STATUS_LABELS: Record<ReviewStatus, string> = {
  "not-reviewed": "Not reviewed",
  "research-reviewed": "Research reviewed",
  "content-reviewed": "Content reviewed",
  "implementation-reviewed": "Implementation reviewed",
  approved: "Approved",
};

export const CLAIM_TYPE_LABELS: Record<ClaimType, string> = {
  "documented-fact": "Documented fact",
  "production-observation": "Production observation",
  "historical-interpretation": "Historical interpretation",
  "project-inference": "Project inference",
  "implementation-choice": "Implementation choice",
};

export const EVIDENCE_STRENGTH_LABELS: Record<EvidenceStrength, string> = {
  primary: "Primary evidence",
  corroborated: "Corroborated",
  observational: "Observational",
  interpretive: "Interpretive",
  insufficient: "Insufficient evidence",
};

export const SOURCE_TYPE_LABELS: Record<ResearchSourceType, string> = {
  "official-documentation": "Official documentation",
  "design-system-documentation": "Design system documentation",
  "production-reference": "Production reference",
  "historical-source": "Historical source",
  "academic-source": "Academic source",
  "industry-analysis": "Industry analysis",
  "community-source": "Community source",
};

export const RELATIONSHIP_TYPE_LABELS: Record<StyleRelationshipType, string> = {
  "influenced-by": "Influenced by",
  influenced: "Influenced",
  "reacted-against": "Reacted against",
  "related-to": "Related to",
  "shares-principles-with": "Shares principles with",
  "often-combined-with": "Often combined with",
  revives: "Revives",
  "revived-by": "Revived by",
  "evolved-alongside": "Evolved alongside",
};

/** Product type names come from the canonical product context records. */
export const PRODUCT_TYPE_LABELS = Object.fromEntries(
  PRODUCT_CONTEXTS.map(({ id, name }) => [id, name]),
) as Record<ProductType, string>;

export const USAGE_CONTEXT_LABELS: Record<UsageContext, string> = {
  "frequent-daily-use": "Frequent daily use",
  "long-session": "Long session",
  "short-session": "Short session",
  "data-heavy": "Data-heavy",
  "task-heavy": "Task-heavy",
  transactional: "Transactional",
  "content-reading": "Content reading",
  "brand-discovery": "Brand discovery",
  "accessibility-critical": "Accessibility-critical",
};

export const FINDER_PRIORITY_LABELS: Record<FinderPriority, string> = {
  accessibility: "Accessibility",
  "information-density": "Information density",
  "brand-expression": "Brand expression",
  "visual-impact": "Visual impact",
  scalability: "Scalability",
  "fast-implementation": "Fast implementation",
  "long-term-maintainability": "Long-term maintainability",
};

export const FINDER_CONSTRAINT_LABELS: Record<FinderConstraint, string> = {
  "accessibility-critical": "Accessibility-critical",
  "data-heavy": "Data-heavy",
  "low-end-devices": "Low-end devices",
  "complex-responsive": "Complex responsive needs",
  "strict-brand-guidelines": "Strict brand guidelines",
  "small-development-team": "Small development team",
};

export const RISK_TYPE_LABELS: Record<RiskType, string> = {
  accessibility: "Accessibility",
  usability: "Usability",
  performance: "Performance",
  maintainability: "Maintainability",
  scalability: "Scalability",
  responsive: "Responsive",
  "visual-noise": "Visual noise",
  "brand-genericity": "Generic brand",
};

export const RISK_SEVERITY_LABELS: Record<RiskSeverity, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
  critical: "Critical",
};

export const RECOMMENDATION_LEVEL_LABELS: Record<RecommendationLevel, string> = {
  "very-strong-fit": "Very strong fit",
  "strong-fit": "Strong fit",
  "conditional-fit": "Conditional fit",
  "use-selectively": "Use selectively",
  "low-fit": "Low fit",
};

/** The stance a level communicates; every page maps it to its own colors and glyphs. */
export type LevelTone = "strong" | "positive" | "neutral" | "caution" | "negative" | "muted" | "missing";

export const EVALUATION_LEVEL_TONES: Record<EvaluationLevel, LevelTone> = {
  "very-strong": "strong",
  strong: "positive",
  moderate: "neutral",
  "requires-care": "caution",
  weak: "negative",
  "not-applicable": "muted",
  "not-evaluated": "missing",
};

export const PRODUCT_FIT_TONES: Record<ProductFitLevel, LevelTone> = {
  excellent: "strong",
  high: "positive",
  medium: "neutral",
  // A conditional fit, not a risk: it reads like the other levels; low and not-recommended carry the risk colour.
  "use-selectively": "neutral",
  low: "caution",
  "not-recommended": "negative",
  "not-evaluated": "missing",
};

export const RECOMMENDATION_LEVEL_TONES: Record<RecommendationLevel, LevelTone> = {
  "very-strong-fit": "strong",
  "strong-fit": "positive",
  "conditional-fit": "neutral",
  "use-selectively": "neutral",
  "low-fit": "caution",
};
