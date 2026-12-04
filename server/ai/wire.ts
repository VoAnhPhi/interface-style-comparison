import type { ResearchAnswer } from "../../src/domain/ai";

/*
 * The local AI trial (S3-AI-002, development only): what the browser sends to
 * the dev server and what it gets back. The browser never sees the API key,
 * the grounding, or the system prompt.
 */

export const ASK_ENDPOINT = "/api/ai/ask";

export type AskRequest = {
  question: string;
};

/** A citation id resolved to something a reader can recognise. */
export type CitationLabel = {
  label: string;
  url?: string;
};

/** What one request cost, for the trial only; the research pages never show numbers like these. */
export type AskUsage = {
  model: string;
  inputTokens: number;
  cachedInputTokens: number;
  outputTokens: number;
  reasoningTokens: number;
  /** Estimated from the published per-token prices in `server/ai/pricing.ts`. */
  estimatedCostUsd: number;
  durationMs: number;
};

export type AskErrorCode =
  | "missing-key"
  | "invalid-request"
  | "auth"
  | "rate-limited"
  | "quota"
  | "provider-error"
  | "unavailable"
  | "refused"
  | "incomplete"
  | "invalid-response";

export type AskResponse =
  | {
    ok: true;
    answer: ResearchAnswer;
    citations: Record<string, CitationLabel>;
    styleNames: Record<string, string>;
    usage: AskUsage;
  }
  | {
    ok: false;
    code: AskErrorCode;
    message: string;
    /** Validation issues when the model returned an answer that breaks the contract. */
    issues?: readonly string[];
    usage?: AskUsage;
  };
