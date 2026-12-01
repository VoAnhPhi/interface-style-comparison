import type { ResearchStatusLabel } from "../research/researchStatus";
import type { FinderAnswers } from "../research/finder";
import {
  MAX_FINDER_PRIORITIES,
  type ClaimType,
  type RecommendationLevel,
  type RiskSeverity,
  type RiskType,
} from "../research/vocabulary";

/*
 * Provider-agnostic AI contract. Nothing here reads env, calls fetch, or
 * imports a provider SDK; adapters that do live outside the domain layer.
 */

/** The advisor takes the same answers as Finder, with the same limit. */
export const MAX_ADVISOR_PRIORITIES = MAX_FINDER_PRIORITIES;
export const MAX_RESEARCH_QUESTION_LENGTH = 500;

/** The Finder answers. Free text is not accepted. */
export type AdvisorRequest = FinderAnswers;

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
