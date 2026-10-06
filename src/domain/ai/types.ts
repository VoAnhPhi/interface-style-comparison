import type { ResearchStatusLabel } from "../research/researchStatus";
import type {
  ClaimType,
  ProductType,
  RecommendationLevel,
  RiskSeverity,
  RiskType,
  UsageContext,
} from "../research/vocabulary";

/*
 * Provider-agnostic AI contract. Nothing here reads env, calls fetch, or
 * imports a provider SDK; adapters that do live outside the domain layer.
 */

/** The Finder step 3 priorities (docs/product/spec-3/FINDER_RULES.md). */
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

/** The Finder step 4 constraints (docs/product/spec-3/FINDER_RULES.md). */
export const FINDER_CONSTRAINTS = [
  "accessibility-critical",
  "data-heavy",
  "low-end-devices",
  "complex-responsive",
  "strict-brand-guidelines",
  "small-development-team",
] as const;

export type FinderConstraint = (typeof FINDER_CONSTRAINTS)[number];

export const MAX_ADVISOR_PRIORITIES = 3;
export const MAX_RESEARCH_QUESTION_LENGTH = 500;

/** Mirrors the Finder steps. Free text is not accepted. */
export type AdvisorRequest = {
  productType: ProductType;
  usageContexts: readonly UsageContext[];
  priorities: readonly FinderPriority[];
  constraints: readonly FinderConstraint[];
};

export type ResearchQuestion = {
  /** Trimmed, 1 to MAX_RESEARCH_QUESTION_LENGTH characters. */
  question: string;
  styleIds?: readonly string[];
};

/**
 * A reference into the grounding: a claim id, a source id, a relationship id,
 * `eval:<styleId>:<criterion>`, or `fit:<styleId>:<productType>`.
 */
export type Citation = {
  id: string;
};

export type AdvisorReason = {
  text: string;
  claimType: ClaimType;
  citations: readonly Citation[];
};

export type AdvisorRisk = {
  riskType: RiskType;
  severity: RiskSeverity;
  condition: string;
  citations: readonly Citation[];
};

export type AdvisorRecommendation = {
  styleId: string;
  level: RecommendationLevel;
  researchStatus: ResearchStatusLabel;
  reasons: readonly AdvisorReason[];
  fitsWhere: readonly string[];
  tradeOffs: readonly string[];
  risks: readonly AdvisorRisk[];
};

export type AdvisorAlternative = {
  styleId: string;
  tradeOff: string;
  citations: readonly Citation[];
};

export type MissingDataNote = {
  styleId: string;
  /** The skipped record, for example `evaluations.accessibility`. */
  field: string;
};

/**
 * The Finder output contract. The Compare handoff URL is not part of the
 * answer: the client builds it from the style ids with the Compare query
 * helpers, so routing keeps owning the URL contract.
 */
export type AdvisorAnswer = {
  promptVersion: string;
  groundingVersion: string;
  recommendations: readonly AdvisorRecommendation[];
  alternatives: readonly AdvisorAlternative[];
  missingData: readonly MissingDataNote[];
};

export type ResearchAnswerPart = {
  text: string;
  citations: readonly Citation[];
};

/** Every style the answer draws on, with the status label copied from the grounding. */
export type ResearchAnswerStyle = {
  styleId: string;
  researchStatus: ResearchStatusLabel;
};

export type ResearchAnswer = {
  promptVersion: string;
  groundingVersion: string;
  answer: readonly ResearchAnswerPart[];
  styles: readonly ResearchAnswerStyle[];
  unanswerable: boolean;
};

export type AiErrorCode =
  | "disabled"
  | "unavailable"
  | "rate-limited"
  | "stale-grounding"
  | "insufficient-research"
  | "invalid-response"
  | "refused"
  | "aborted";

export type AiError = {
  code: AiErrorCode;
  message: string;
};

export type AiResult<T> =
  | { ok: true; value: T }
  | { ok: false; error: AiError };

export type AiRequestOptions = {
  signal?: AbortSignal;
};

/** Implemented by every adapter: disabled, HTTP proxy client, or a test double. */
export interface ResearchAiService {
  advise(
    request: AdvisorRequest,
    options?: AiRequestOptions,
  ): Promise<AiResult<AdvisorAnswer>>;
  ask(
    question: ResearchQuestion,
    options?: AiRequestOptions,
  ): Promise<AiResult<ResearchAnswer>>;
}

/**
 * The wire body a client sends to the future server proxy. It carries the
 * versions it was built against but never the grounding or a system prompt;
 * the server builds both from the domain modules.
 */
export type AiTaskRequest = {
  promptVersion: string;
  groundingVersion: string;
} & (
  | { task: "advise"; request: AdvisorRequest }
  | { task: "ask"; request: ResearchQuestion }
);
