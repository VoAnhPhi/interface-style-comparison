import { containsScorePhrasing } from "../research/qualitativeText";
import {
  type DomainValidationIssue,
  isNonEmptyString,
  isRecord,
} from "../research/validation";
import {
  type VocabularyName,
  type VocabularyValue,
  isVocabularyValue,
} from "../research/vocabulary";
import {
  type GroundingContext,
  type GroundingStyle,
  indexCitationIds,
} from "./grounding";
import { PROMPT_VERSION } from "./promptContract";
import type {
  AdvisorAlternative,
  AdvisorAnswer,
  AdvisorReason,
  AdvisorRecommendation,
  AdvisorRisk,
  Citation,
  MissingDataNote,
  ResearchAnswer,
  ResearchAnswerPart,
  ResearchAnswerStyle,
} from "./types";

/*
 * Parse-first boundary for model output (docs/ARCHITECTURE.md). Runs on the
 * client and on the future server proxy. An answer is accepted only when its
 * shape, vocabulary, style ids, citation ids, status labels, and versions all
 * match the grounding it was built against, and no text reads as a score.
 */

/**
 * Ranking words a model must not use. They stay out of SCORE_PATTERNS so the
 * research dataset contract keeps its exact behaviour.
 */
export const AI_RANKING_PATTERNS: readonly RegExp[] = [
  /\bwinners?\b/i,
  /\bbest\s+(?:style|direction|choice|option|fit|match|pick)s?\b/i,
  /\bmatch\s+score\b/i,
  /\btop\s+pick\b/i,
  /\bnumber\s+one\b/i,
  /#\s*1\b/,
  /\branked\s+(?:first|second|third|#?\d+)\b/i,
];

export type AnswerParseResult<T> =
  | { ok: true; value: T }
  | { ok: false; issues: DomainValidationIssue[] };

type ParseScope = {
  issues: DomainValidationIssue[];
  citationIds: ReadonlySet<string>;
  stylesById: ReadonlyMap<string, GroundingStyle>;
};

function createScope(context: GroundingContext): ParseScope {
  return {
    issues: [],
    citationIds: indexCitationIds(context),
    stylesById: new Map(context.styles.map((style) => [style.id, style])),
  };
}

/** Accepts an object with exactly these fields, as the closed output schemas require. */
function readObject(
  value: unknown,
  fields: readonly string[],
  path: string,
  scope: ParseScope,
): Record<string, unknown> | undefined {
  if (!isRecord(value)) {
    scope.issues.push({ code: "invalid-value", path, message: "Expected an object." });
    return undefined;
  }

  for (const field of Object.keys(value)) {
    if (!fields.includes(field)) {
      scope.issues.push({
        code: "forbidden-field",
        path: `${path}.${field}`,
        message: `${field} is not part of the answer contract.`,
      });
    }
  }

  for (const field of fields) {
    if (!(field in value)) {
      scope.issues.push({
        code: "missing-required-field",
        path: `${path}.${field}`,
        message: `${field} is required.`,
      });
    }
  }

  return value;
}

function readText(record: Record<string, unknown>, field: string, path: string, scope: ParseScope): string {
  const value = record[field];

  if (!isNonEmptyString(value)) {
    if (field in record) {
      scope.issues.push({
        code: "missing-required-field",
        path: `${path}.${field}`,
        message: `${field} must be a non-empty string.`,
      });
    }
    return "";
  }

  return value;
}

function readArray(
  record: Record<string, unknown>,
  field: string,
  path: string,
  scope: ParseScope,
): readonly unknown[] {
  const value = record[field];

  if (!Array.isArray(value)) {
    if (field in record) {
      scope.issues.push({
        code: "invalid-value",
        path: `${path}.${field}`,
        message: `${field} must be an array.`,
      });
    }
    return [];
  }

  return value;
}

function readTextList(
  record: Record<string, unknown>,
  field: string,
  path: string,
  scope: ParseScope,
): string[] {
  return readArray(record, field, path, scope).flatMap((item, index) => {
    if (isNonEmptyString(item)) return [item];

    scope.issues.push({
      code: "invalid-value",
      path: `${path}.${field}[${index}]`,
      message: "Expected a non-empty string.",
    });
    return [];
  });
}

function readVocabulary<Name extends VocabularyName>(
  record: Record<string, unknown>,
  field: string,
  vocabulary: Name,
  path: string,
  scope: ParseScope,
): VocabularyValue<Name> | undefined {
  const value = record[field];

  if (isVocabularyValue(vocabulary, value)) {
    return value;
  }

  if (field in record) {
    scope.issues.push({
      code: "invalid-value",
      path: `${path}.${field}`,
      message: `Unsupported ${vocabulary} value: ${String(value)}.`,
    });
  }
  return undefined;
}

function readCitations(record: Record<string, unknown>, path: string, scope: ParseScope): Citation[] {
  const items = readArray(record, "citations", path, scope);

  if (items.length === 0 && "citations" in record) {
    scope.issues.push({
      code: "missing-required-field",
      path: `${path}.citations`,
      message: "At least one citation is required.",
    });
  }

  return items.flatMap((item, index) => {
    const itemPath = `${path}.citations[${index}]`;
    const citation = readObject(item, ["id"], itemPath, scope);
    if (citation === undefined) return [];

    const id = readText(citation, "id", itemPath, scope);
    if (id === "") return [];

    if (!scope.citationIds.has(id)) {
      scope.issues.push({
        code: "invalid-reference",
        path: `${itemPath}.id`,
        message: `Unknown citation id: ${id}.`,
      });
      return [];
    }

    return [{ id }];
  });
}

function readStyle(
  record: Record<string, unknown>,
  path: string,
  scope: ParseScope,
): GroundingStyle | undefined {
  const styleId = readText(record, "styleId", path, scope);
  if (styleId === "") return undefined;

  const style = scope.stylesById.get(styleId);
  if (style === undefined) {
    scope.issues.push({
      code: "invalid-reference",
      path: `${path}.styleId`,
      message: `Style ${styleId} is not in the grounding.`,
    });
  }
  return style;
}

/** The label must be the one the grounding gave that style, so a draft is never shown as approved. */
function checkResearchStatus(
  record: Record<string, unknown>,
  style: GroundingStyle | undefined,
  path: string,
  scope: ParseScope,
): void {
  if (style !== undefined && record.researchStatus !== style.researchStatus) {
    scope.issues.push({
      code: "invalid-value",
      path: `${path}.researchStatus`,
      message: `researchStatus for ${style.id} must be ${style.researchStatus}.`,
    });
  }
}

function checkVersions(
  record: Record<string, unknown>,
  context: GroundingContext,
  scope: ParseScope,
): void {
  if ("promptVersion" in record && record.promptVersion !== PROMPT_VERSION) {
    scope.issues.push({
      code: "invalid-value",
      path: "answer.promptVersion",
      message: `Expected prompt version ${PROMPT_VERSION}.`,
    });
  }

  if ("groundingVersion" in record && record.groundingVersion !== context.groundingVersion) {
    scope.issues.push({
      code: "invalid-value",
      path: "answer.groundingVersion",
      message: "The answer was built against a different grounding version.",
    });
  }
}

function checkPhrasing(value: unknown, path: string, scope: ParseScope): void {
  if (typeof value === "string") {
    if (containsScorePhrasing(value) || AI_RANKING_PATTERNS.some((pattern) => pattern.test(value))) {
      scope.issues.push({
        code: "invalid-value",
        path,
        message: "Text reads as a score, percentage, or ranking; answers stay qualitative.",
      });
    }
    return;
  }

  if (Array.isArray(value)) {
    value.forEach((item, index) => checkPhrasing(item, `${path}[${index}]`, scope));
    return;
  }

  if (isRecord(value)) {
    for (const [key, item] of Object.entries(value)) {
      checkPhrasing(item, `${path}.${key}`, scope);
    }
  }
}

function checkUniqueStyles(
  styleIds: readonly string[],
  path: string,
  scope: ParseScope,
): void {
  const seen = new Set<string>();

  styleIds.forEach((styleId, index) => {
    if (seen.has(styleId)) {
      scope.issues.push({
        code: "duplicate-id",
        path: `${path}[${index}].styleId`,
        message: `Style ${styleId} is listed twice.`,
      });
    }
    seen.add(styleId);
  });
}

function finish<T>(value: T, scope: ParseScope): AnswerParseResult<T> {
  return scope.issues.length === 0
    ? { ok: true, value }
    : { ok: false, issues: scope.issues };
}

function parseReason(item: unknown, path: string, scope: ParseScope): AdvisorReason[] {
  const record = readObject(item, ["text", "claimType", "citations"], path, scope);
  if (record === undefined) return [];

  const text = readText(record, "text", path, scope);
  const claimType = readVocabulary(record, "claimType", "claimType", path, scope);
  const citations = readCitations(record, path, scope);

  return claimType === undefined ? [] : [{ text, claimType, citations }];
}

function parseRisk(item: unknown, path: string, scope: ParseScope): AdvisorRisk[] {
  const record = readObject(item, ["riskType", "severity", "condition", "citations"], path, scope);
  if (record === undefined) return [];

  const riskType = readVocabulary(record, "riskType", "riskType", path, scope);
  const severity = readVocabulary(record, "severity", "riskSeverity", path, scope);
  const condition = readText(record, "condition", path, scope);
  const citations = readCitations(record, path, scope);

  return riskType === undefined || severity === undefined
    ? []
    : [{ riskType, severity, condition, citations }];
}

function parseRecommendation(
  item: unknown,
  path: string,
  scope: ParseScope,
): AdvisorRecommendation[] {
  const record = readObject(
    item,
    ["styleId", "level", "researchStatus", "reasons", "fitsWhere", "tradeOffs", "risks"],
    path,
    scope,
  );
  if (record === undefined) return [];

  const style = readStyle(record, path, scope);
  const level = readVocabulary(record, "level", "recommendationLevel", path, scope);
  checkResearchStatus(record, style, path, scope);

  const reasonItems = readArray(record, "reasons", path, scope);
  if (reasonItems.length === 0 && "reasons" in record) {
    scope.issues.push({
      code: "missing-required-field",
      path: `${path}.reasons`,
      message: "A recommendation needs at least one cited reason.",
    });
  }
  const reasons = reasonItems.flatMap((reason, index) => parseReason(reason, `${path}.reasons[${index}]`, scope));

  const fitsWhere = readTextList(record, "fitsWhere", path, scope);
  if (level === "use-selectively" && fitsWhere.length === 0) {
    scope.issues.push({
      code: "missing-required-field",
      path: `${path}.fitsWhere`,
      message: "A use-selectively recommendation must name the surfaces it fits.",
    });
  }

  const tradeOffs = readTextList(record, "tradeOffs", path, scope);
  const risks = readArray(record, "risks", path, scope)
    .flatMap((risk, index) => parseRisk(risk, `${path}.risks[${index}]`, scope));

  return style === undefined || level === undefined
    ? []
    : [{
      styleId: style.id,
      level,
      researchStatus: style.researchStatus,
      reasons,
      fitsWhere,
      tradeOffs,
      risks,
    }];
}

function parseAlternative(item: unknown, path: string, scope: ParseScope): AdvisorAlternative[] {
  const record = readObject(item, ["styleId", "tradeOff", "citations"], path, scope);
  if (record === undefined) return [];

  const style = readStyle(record, path, scope);
  const tradeOff = readText(record, "tradeOff", path, scope);
  const citations = readCitations(record, path, scope);

  return style === undefined ? [] : [{ styleId: style.id, tradeOff, citations }];
}

function parseMissingData(item: unknown, path: string, scope: ParseScope): MissingDataNote[] {
  const record = readObject(item, ["styleId", "field"], path, scope);
  if (record === undefined) return [];

  const style = readStyle(record, path, scope);
  const field = readText(record, "field", path, scope);

  return style === undefined ? [] : [{ styleId: style.id, field }];
}

/** An alternative offers a different trade-off, so it is never one of the recommended styles. */
function checkAlternativesDiffer(
  recommendations: readonly AdvisorRecommendation[],
  alternatives: readonly AdvisorAlternative[],
  scope: ParseScope,
): void {
  const recommended = new Set(recommendations.map(({ styleId }) => styleId));

  alternatives.forEach(({ styleId }, index) => {
    if (recommended.has(styleId)) {
      scope.issues.push({
        code: "invalid-value",
        path: `answer.alternatives[${index}].styleId`,
        message: `Style ${styleId} is already recommended; an alternative must be another style.`,
      });
    }
  });
}

/**
 * A reason must rest on the recommended style's own research: when every id
 * it cites belongs to some style, at least one must belong to this one.
 * Sources belong to no style, so a reason citing a source passes.
 */
function checkReasonsCiteOwnStyle(
  recommendations: readonly AdvisorRecommendation[],
  context: GroundingContext,
  scope: ParseScope,
): void {
  const owners = indexCitationOwners(context);

  recommendations.forEach(({ styleId, reasons }, recommendationIndex) => {
    reasons.forEach(({ citations }, reasonIndex) => {
      const citationOwners = citations.map(({ id }) => owners.get(id));
      if (citationOwners.length > 0 && citationOwners.every((owner) => owner !== undefined && owner !== styleId)) {
        scope.issues.push({
          code: "invalid-reference",
          path: `answer.recommendations[${recommendationIndex}].reasons[${reasonIndex}].citations`,
          message: `A reason for ${styleId} cites only other styles' research.`,
        });
      }
    });
  });
}

export function parseAdvisorAnswer(
  value: unknown,
  context: GroundingContext,
): AnswerParseResult<AdvisorAnswer> {
  const scope = createScope(context);
  const record = readObject(
    value,
    ["promptVersion", "groundingVersion", "recommendations", "alternatives", "missingData"],
    "answer",
    scope,
  );
  if (record === undefined) return { ok: false, issues: scope.issues };

  checkVersions(record, context, scope);

  const recommendations = readArray(record, "recommendations", "answer", scope)
    .flatMap((item, index) => parseRecommendation(item, `answer.recommendations[${index}]`, scope));
  checkUniqueStyles(
    recommendations.map(({ styleId }) => styleId),
    "answer.recommendations",
    scope,
  );

  const alternatives = readArray(record, "alternatives", "answer", scope)
    .flatMap((item, index) => parseAlternative(item, `answer.alternatives[${index}]`, scope));
  if (recommendations.length > 0 && alternatives.length === 0) {
    scope.issues.push({
      code: "missing-required-field",
      path: "answer.alternatives",
      message: "A recommendation needs at least one alternative with a different trade-off.",
    });
  }
  checkAlternativesDiffer(recommendations, alternatives, scope);
  checkReasonsCiteOwnStyle(recommendations, context, scope);

  const missingData = readArray(record, "missingData", "answer", scope)
    .flatMap((item, index) => parseMissingData(item, `answer.missingData[${index}]`, scope));

  checkPhrasing(value, "answer", scope);

  return finish({
    promptVersion: PROMPT_VERSION,
    groundingVersion: context.groundingVersion,
    recommendations,
    alternatives,
    missingData,
  }, scope);
}

/** Maps each style-owned citation id (claim, evaluation, product fit, relationship) to its style. */
function indexCitationOwners(context: GroundingContext): ReadonlyMap<string, string> {
  const owners = new Map<string, string>();

  for (const style of context.styles) {
    for (const group of [style.claims, style.evaluations, style.productFit, style.relationships]) {
      for (const { id } of group) {
        owners.set(id, style.id);
      }
    }
  }

  return owners;
}

function parseAnswerPart(item: unknown, path: string, scope: ParseScope): ResearchAnswerPart[] {
  const record = readObject(item, ["text", "citations"], path, scope);
  if (record === undefined) return [];

  return [{
    text: readText(record, "text", path, scope),
    citations: readCitations(record, path, scope),
  }];
}

function parseAnswerStyle(item: unknown, path: string, scope: ParseScope): ResearchAnswerStyle[] {
  const record = readObject(item, ["styleId", "researchStatus"], path, scope);
  if (record === undefined) return [];

  const style = readStyle(record, path, scope);
  checkResearchStatus(record, style, path, scope);

  return style === undefined
    ? []
    : [{ styleId: style.id, researchStatus: style.researchStatus }];
}

export function parseResearchAnswer(
  value: unknown,
  context: GroundingContext,
): AnswerParseResult<ResearchAnswer> {
  const scope = createScope(context);
  const record = readObject(
    value,
    ["promptVersion", "groundingVersion", "answer", "styles", "unanswerable"],
    "answer",
    scope,
  );
  if (record === undefined) return { ok: false, issues: scope.issues };

  checkVersions(record, context, scope);

  const unanswerable = record.unanswerable;
  if ("unanswerable" in record && typeof unanswerable !== "boolean") {
    scope.issues.push({
      code: "invalid-value",
      path: "answer.unanswerable",
      message: "unanswerable must be a boolean.",
    });
  }

  const answer = readArray(record, "answer", "answer", scope)
    .flatMap((item, index) => parseAnswerPart(item, `answer.answer[${index}]`, scope));
  if (unanswerable === false && answer.length === 0) {
    scope.issues.push({
      code: "missing-required-field",
      path: "answer.answer",
      message: "An answerable question needs at least one cited answer part.",
    });
  }
  if (unanswerable === true && answer.length > 0) {
    scope.issues.push({
      code: "invalid-value",
      path: "answer.answer",
      message: "An unanswerable question leaves the answer empty.",
    });
  }

  const styles = readArray(record, "styles", "answer", scope)
    .flatMap((item, index) => parseAnswerStyle(item, `answer.styles[${index}]`, scope));
  checkUniqueStyles(styles.map(({ styleId }) => styleId), "answer.styles", scope);

  // Every style the answer cites must carry its status label in `styles`.
  const listed = new Set(styles.map(({ styleId }) => styleId));
  const owners = indexCitationOwners(context);
  answer.forEach((part, partIndex) => {
    part.citations.forEach(({ id }, citationIndex) => {
      const owner = owners.get(id);
      if (owner !== undefined && !listed.has(owner)) {
        scope.issues.push({
          code: "missing-required-field",
          path: `answer.answer[${partIndex}].citations[${citationIndex}]`,
          message: `The answer cites ${owner} but does not list its research status.`,
        });
      }
    });
  });

  checkPhrasing(value, "answer", scope);

  return finish({
    promptVersion: PROMPT_VERSION,
    groundingVersion: context.groundingVersion,
    answer,
    styles,
    unanswerable: unanswerable === true,
  }, scope);
}
