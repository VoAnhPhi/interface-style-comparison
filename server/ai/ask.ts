import {
  MAX_RESEARCH_QUESTION_LENGTH,
  PROMPT_VERSION,
  RESEARCH_ANSWER_OUTPUT_SCHEMA,
  buildGroundingContext,
  buildQuestionUserMessage,
  buildSystemPrompt,
  parseResearchAnswer,
  serializeGroundingContext,
  type GroundingContext,
} from "../../src/domain/ai";
import {
  COMPLEXITY_LEVEL_LABELS,
  CRITERION_LABELS,
  EVALUATION_LEVEL_LABELS,
  PRODUCT_FIT_LEVEL_LABELS,
  PRODUCT_TYPE_LABELS,
  RELATIONSHIP_TYPE_LABELS,
} from "../../src/domain/research/labels";
import { formatDetailParam, normalizedResearchStyles, type DetailRef } from "../../src/domain/research";
import { getStyleRoute } from "../../src/routing/routes";
import { callStructured, type CallUsage, type ReasoningEffort } from "./openai";
import { estimateCostUsd } from "./pricing";
import type { AskResponse, AskUsage, CitationLabel } from "./wire";

/*
 * Answers one research question from the approved records (S3-AI-002, local
 * trial). The grounding, the system prompt, and the key stay on the server;
 * every answer is checked against the prompt contract before the page sees it.
 */

const DEFAULT_MODEL = "gpt-6-luna";
const DEFAULT_EFFORT: ReasoningEffort = "medium";
const EFFORTS: readonly ReasoningEffort[] = ["none", "low", "medium", "high", "xhigh", "max"];
const LABEL_LIMIT = 70;

export type AskConfig = {
  apiKey: string;
  /** From AI_MODEL in .env.local; gpt-6-luna when unset. */
  model?: string;
  /** From AI_REASONING_EFFORT in .env.local; medium when unset. */
  effort?: string;
};

type Prepared = {
  context: GroundingContext;
  systemPrompt: string;
  citations: Record<string, CitationLabel>;
  styleNames: Record<string, string>;
};

let prepared: Prepared | null = null;

function shorten(text: string): string {
  return text.length > LABEL_LIMIT ? `${text.slice(0, LABEL_LIMIT - 3).trimEnd()}...` : text;
}

function levelLabel(level: string): string {
  return (EVALUATION_LEVEL_LABELS as Record<string, string>)[level]
    ?? (COMPLEXITY_LEVEL_LABELS as Record<string, string>)[level]
    ?? level;
}

/** Built once per server module load: the grounding is deterministic, so the prompt prefix stays byte-identical. */
function prepare(): Prepared {
  if (prepared) return prepared;

  // Production would use approved records only (ADR 0011); every record is approved since 2026-12-01.
  const context = buildGroundingContext(normalizedResearchStyles, { minimumStatus: "approved" });
  const styleNames = Object.fromEntries(context.styles.map(({ id, name }) => [id, name]));
  const slugs = new Map(normalizedResearchStyles.map(({ id, slug }) => [id, slug]));
  /** The style's dossier, opened on one detail item when the dossier has that kind (ids from `getDossierDetailIds`). */
  const dossierHref = (styleId: string, detail?: DetailRef) => {
    const slug = slugs.get(styleId);
    if (!slug) return undefined;
    return detail ? `${getStyleRoute(slug)}?detail=${formatDetailParam(detail)}` : getStyleRoute(slug);
  };
  const citations: Record<string, CitationLabel> = {};

  for (const source of context.sources) {
    citations[source.id] = {
      kind: "source",
      label: shorten(source.publisher ? `${source.title} (${source.publisher})` : source.title),
      url: source.url,
    };
  }

  for (const style of context.styles) {
    for (const claim of style.claims) {
      citations[claim.id] = { kind: "claim", label: shorten(`${style.name}: ${claim.statement}`), href: dossierHref(style.id) };
    }
    for (const evaluation of style.evaluations) {
      citations[evaluation.id] = {
        kind: "evaluation",
        label: `${style.name}: ${CRITERION_LABELS[evaluation.criterion]} (${levelLabel(evaluation.level)})`,
        href: dossierHref(style.id, { kind: "evaluation", id: evaluation.criterion }),
      };
    }
    for (const fit of style.productFit) {
      citations[fit.id] = {
        kind: "fit",
        href: dossierHref(style.id, { kind: "fit", id: fit.productType }),
        label: `${style.name}: fit for ${PRODUCT_TYPE_LABELS[fit.productType]} (${PRODUCT_FIT_LEVEL_LABELS[fit.level]})`,
      };
    }
    for (const relationship of style.relationships) {
      citations[relationship.id] = {
        kind: "relationship",
        href: dossierHref(style.id, { kind: "relation", id: relationship.id }),
        label: `${style.name} ${RELATIONSHIP_TYPE_LABELS[relationship.type].toLowerCase()} ${styleNames[relationship.targetStyleId] ?? relationship.targetStyleId}`,
      };
    }
  }

  prepared = { context, systemPrompt: buildSystemPrompt(serializeGroundingContext(context)), citations, styleNames };
  return prepared;
}

function toUsage(model: string, usage: CallUsage, durationMs: number): AskUsage {
  return {
    model,
    inputTokens: usage.inputTokens,
    cachedInputTokens: usage.cachedInputTokens,
    outputTokens: usage.outputTokens,
    reasoningTokens: usage.reasoningTokens,
    estimatedCostUsd: estimateCostUsd(model, usage) ?? 0,
    durationMs,
  };
}

export async function answerQuestion(input: unknown, config: AskConfig): Promise<AskResponse> {
  const question = typeof input === "object" && input !== null && "question" in input
    ? (input as { question: unknown }).question
    : undefined;

  if (typeof question !== "string" || question.trim().length === 0 || question.trim().length > MAX_RESEARCH_QUESTION_LENGTH) {
    return {
      ok: false,
      code: "invalid-request",
      message: `A question is 1 to ${MAX_RESEARCH_QUESTION_LENGTH} characters.`,
    };
  }

  const model = config.model?.trim() || DEFAULT_MODEL;
  const effort = EFFORTS.find((value) => value === config.effort?.trim()) ?? DEFAULT_EFFORT;
  const { context, systemPrompt, citations, styleNames } = prepare();

  if (context.styles.length === 0) {
    return { ok: false, code: "invalid-response", message: "No approved research records to answer from." };
  }

  const started = Date.now();
  const result = await callStructured({
    apiKey: config.apiKey,
    model,
    effort,
    instructions: systemPrompt,
    userMessage: buildQuestionUserMessage({ question }),
    schemaName: `research_answer_${PROMPT_VERSION.replace(/\W/g, "_")}`,
    schema: RESEARCH_ANSWER_OUTPUT_SCHEMA,
  });
  const durationMs = Date.now() - started;

  if (!result.ok) {
    return {
      ok: false,
      code: result.failure,
      message: result.message,
      usage: result.usage ? toUsage(model, result.usage, durationMs) : undefined,
    };
  }

  const usage = toUsage(model, result.usage, durationMs);

  const parsed = parseResearchAnswer(result.value, context);

  if (!parsed.ok) {
    return {
      ok: false,
      code: "invalid-response",
      message: "The model answered, but the answer breaks the research contract, so it is not shown.",
      issues: parsed.issues.map(({ path, message }) => `${path}: ${message}`),
      usage,
    };
  }

  return { ok: true, answer: parsed.value, citations, styleNames, usage };
}
