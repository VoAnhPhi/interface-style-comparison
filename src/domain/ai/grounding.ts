import { normalizedResearchStyles } from "../research/catalog";
import type { ResearchSource } from "../research/evidence";
import { METHODOLOGY_AI_RESEARCH_PASS_DATE } from "../research/methodology";
import {
  type ResearchStatusLabel,
  getResearchStatusLabel,
} from "../research/researchStatus";
import type { ResearchStyle } from "../research/style";
import {
  type ClaimType,
  type ComplexityLevel,
  type ContentStatus,
  type CoreEvaluationCriterion,
  type DimensionLevel,
  type EvaluationLevel,
  type EvidenceStrength,
  type ProductFitLevel,
  type ProductType,
  type ProductionReadiness,
  type ResearchSourceType,
  type ReviewStatus,
  type StyleClassification,
  type StyleEra,
  type StyleMaturity,
  type StyleRelationshipType,
  type VisualDNADimension,
  CORE_EVALUATION_CRITERIA,
  VISUAL_DNA_DIMENSIONS,
} from "../research/vocabulary";

/*
 * Deterministic projection of the research catalog that a model answers
 * from. No clock, no randomness, fixed key order, catalog order for styles
 * and id order for sources: the same records always serialize to the same
 * bytes, so the system prompt prefix stays cacheable.
 */

export const GROUNDING_SCHEMA_VERSION = "grounding-v1";

/**
 * `research-draft` grounds answers in every eligible record, each labelled;
 * `approved` keeps only records a human reviewer approved.
 */
export type GroundingMinimumStatus = ResearchStatusLabel;

export type GroundingOptions = {
  minimumStatus: GroundingMinimumStatus;
};

/**
 * `draft` is still being authored, `incomplete` has missing parts, and
 * `archived` is retired; none of them may ground an answer.
 */
const GROUNDING_CONTENT_STATUSES: ReadonlySet<ContentStatus> = new Set<ContentStatus>([
  "published",
  "under-review",
  "needs-update",
]);

const DATASET_STATUS_NOTE =
  "Every record is authored by this project. Research drafts await human review; " +
  "only approved records passed publication and review approval. Approval covers a record as a whole; " +
  "its sources and claims keep their own research status.";

export type GroundingStatement = {
  id: string;
  text: string;
  claimId: string;
};

export type GroundingVisualSignal = {
  dimension: VisualDNADimension;
  level: DimensionLevel;
  reason: string;
  claimId: string;
};

type GroundingAssessment = {
  /** Citation id. */
  id: string;
  reason: string;
  strengths: readonly string[];
  risks: readonly string[];
  conditions: readonly string[];
  claimType: ClaimType;
  sourceIds: readonly string[];
};

export type GroundingEvaluation = GroundingAssessment & {
  criterion: CoreEvaluationCriterion;
  level: EvaluationLevel | ComplexityLevel;
};

export type GroundingProductFit = GroundingAssessment & {
  productType: ProductType;
  level: ProductFitLevel;
};

export type GroundingClaim = {
  id: string;
  statement: string;
  claimType: ClaimType;
  evidenceStrength: EvidenceStrength;
  interpretationNote?: string;
  sourceIds: readonly string[];
  researchStatus: ResearchStatusLabel;
};

export type GroundingRelationship = {
  id: string;
  type: StyleRelationshipType;
  targetStyleId: string;
  explanation: string;
  claimType: ClaimType;
  sourceIds: readonly string[];
};

export type GroundingStyle = {
  id: string;
  name: string;
  aliases: readonly string[];
  summary: string;
  researchStatus: ResearchStatusLabel;
  contentStatus: ContentStatus;
  reviewStatus: ReviewStatus;
  reviewedAt?: string;
  contentVersion: string;
  classifications: readonly StyleClassification[];
  eras: readonly StyleEra[];
  maturity: StyleMaturity;
  productionReadiness: ProductionReadiness;
  definition: GroundingStatement;
  principles: readonly GroundingStatement[];
  distinguishingSignals: readonly GroundingStatement[];
  visualDNA: readonly GroundingVisualSignal[];
  evaluations: readonly GroundingEvaluation[];
  productFit: readonly GroundingProductFit[];
  claims: readonly GroundingClaim[];
  relationships: readonly GroundingRelationship[];
};

export type GroundingSource = {
  id: string;
  title: string;
  type: ResearchSourceType;
  publisher?: string;
  url?: string;
  localReference?: string;
  publishedAt?: string;
  retrievedAt?: string;
  limitations: readonly string[];
  researchStatus: ResearchStatusLabel;
};

export type GroundingDatasetStatus = {
  approved: number;
  researchDraft: number;
  aiResearchPassDate: string;
  note: string;
};

export type GroundingContext = {
  schemaVersion: typeof GROUNDING_SCHEMA_VERSION;
  groundingVersion: string;
  minimumStatus: GroundingMinimumStatus;
  datasetStatus: GroundingDatasetStatus;
  styles: readonly GroundingStyle[];
  sources: readonly GroundingSource[];
};

export function evaluationCitationId(styleId: string, criterion: CoreEvaluationCriterion): string {
  return `eval:${styleId}:${criterion}`;
}

export function productFitCitationId(styleId: string, productType: ProductType): string {
  return `fit:${styleId}:${productType}`;
}

export function isGroundingEligible(
  style: Pick<ResearchStyle, "review">,
  minimumStatus: GroundingMinimumStatus,
): boolean {
  if (!GROUNDING_CONTENT_STATUSES.has(style.review.contentStatus)) {
    return false;
  }

  return minimumStatus === "research-draft"
    || getResearchStatusLabel(style.review) === "approved";
}

function projectStatement(statement: ResearchStyle["definition"]): GroundingStatement {
  return { id: statement.id, text: statement.text, claimId: statement.claimId };
}

function projectStyle(style: ResearchStyle): GroundingStyle {
  return {
    id: style.id,
    name: style.name,
    aliases: style.aliases,
    summary: style.summary,
    researchStatus: getResearchStatusLabel(style.review),
    contentStatus: style.review.contentStatus,
    reviewStatus: style.review.reviewStatus,
    reviewedAt: style.review.reviewedAt,
    contentVersion: style.version.contentVersion,
    classifications: style.classifications,
    eras: style.eras,
    maturity: style.maturity,
    productionReadiness: style.productionReadiness,
    definition: projectStatement(style.definition),
    principles: style.principles.map(projectStatement),
    distinguishingSignals: style.distinguishingSignals.map(projectStatement),
    visualDNA: VISUAL_DNA_DIMENSIONS.map((dimension) => {
      const signal = style.visualDNA[dimension];
      return {
        dimension,
        level: signal.level,
        reason: signal.reason,
        claimId: signal.claimId,
      };
    }),
    evaluations: CORE_EVALUATION_CRITERIA.map((criterion) => {
      const evaluation = style.evaluations[criterion];
      return {
        id: evaluationCitationId(style.id, criterion),
        criterion,
        level: evaluation.level,
        reason: evaluation.reason,
        strengths: evaluation.strengths,
        risks: evaluation.risks,
        conditions: evaluation.conditions,
        claimType: evaluation.claimType,
        sourceIds: evaluation.evidence,
      };
    }),
    productFit: style.productFit.map((fit) => ({
      id: productFitCitationId(style.id, fit.productType),
      productType: fit.productType,
      level: fit.level,
      reason: fit.reason,
      strengths: fit.strengths,
      risks: fit.risks,
      conditions: fit.conditions,
      claimType: fit.claimType,
      sourceIds: fit.evidence,
    })),
    claims: style.claims.map((claim) => ({
      id: claim.id,
      statement: claim.statement,
      claimType: claim.claimType,
      evidenceStrength: claim.evidenceStrength,
      interpretationNote: claim.interpretationNote,
      sourceIds: claim.sourceIds,
      researchStatus: getResearchStatusLabel(claim.review),
    })),
    relationships: style.relationships.map((relationship) => ({
      id: relationship.id,
      type: relationship.type,
      targetStyleId: relationship.targetStyleId,
      explanation: relationship.explanation,
      claimType: relationship.claimType,
      sourceIds: relationship.sourceIds,
    })),
  };
}

function projectSource(source: ResearchSource): GroundingSource {
  return {
    id: source.id,
    title: source.title,
    type: source.type,
    publisher: source.publisher,
    url: source.url,
    localReference: source.localReference,
    publishedAt: source.publishedAt,
    retrievedAt: source.retrievedAt,
    limitations: source.limitations,
    researchStatus: getResearchStatusLabel(source.review),
  };
}

/** Collects sources across styles; one id must always mean one source body. */
function collectSources(styles: readonly ResearchStyle[]): GroundingSource[] {
  const byId = new Map<string, { source: GroundingSource; body: string }>();

  for (const style of styles) {
    for (const source of style.sources) {
      const projected = projectSource(source);
      const body = JSON.stringify(projected);
      const existing = byId.get(source.id);

      if (existing === undefined) {
        byId.set(source.id, { source: projected, body });
      } else if (existing.body !== body) {
        throw new Error(
          `Grounding source id ${source.id} maps to two different sources; ` +
            "a citation id must name exactly one source.",
        );
      }
    }
  }

  // Code-unit order, not localeCompare, so the order never depends on the runtime locale.
  return [...byId.values()]
    .map(({ source }) => source)
    .sort((left, right) => (left.id < right.id ? -1 : left.id > right.id ? 1 : 0));
}

/**
 * A citation id must name exactly one record across every citable kind:
 * sources, claims, evaluations, product fits, and relationships. Sources
 * shared by several styles are already collapsed to one entry.
 */
function assertUniqueCitationIds(styles: readonly GroundingStyle[], sources: readonly GroundingSource[]): void {
  const owners = new Map<string, string>(sources.map(({ id }) => [id, "a source"]));

  for (const style of styles) {
    for (const [kind, group] of [
      ["claim", style.claims],
      ["evaluation", style.evaluations],
      ["product fit", style.productFit],
      ["relationship", style.relationships],
    ] as const) {
      for (const { id } of group) {
        const owner = owners.get(id);

        if (owner !== undefined) {
          throw new Error(
            `Grounding citation id ${id} names both ${owner} and a ${kind} of ${style.id}; ` +
              "a citation id must name exactly one record.",
          );
        }
        owners.set(id, `a ${kind} of ${style.id}`);
      }
    }
  }
}

/**
 * The version a client and the server must agree on. It changes whenever a
 * grounded style is added, removed, re-versioned, or changes research status.
 */
function buildGroundingVersion(styles: readonly GroundingStyle[]): string {
  const entries = styles.map(
    (style) => `${style.id}@${style.contentVersion}:${style.researchStatus}`,
  );
  return `${GROUNDING_SCHEMA_VERSION};${entries.join(",")}`;
}

/**
 * Projects the eligible research records into the grounding a model answers
 * from. With `minimumStatus: "approved"` and no approved records, the context
 * has no styles; the caller must then answer `insufficient-research`.
 */
export function buildGroundingContext(
  styles: readonly ResearchStyle[] = normalizedResearchStyles,
  options: GroundingOptions = { minimumStatus: "research-draft" },
): GroundingContext {
  const eligible = styles.filter((style) => isGroundingEligible(style, options.minimumStatus));
  const groundingStyles = eligible.map(projectStyle);
  const sources = collectSources(eligible);
  assertUniqueCitationIds(groundingStyles, sources);

  const approved = groundingStyles.filter(({ researchStatus }) => researchStatus === "approved").length;

  return {
    schemaVersion: GROUNDING_SCHEMA_VERSION,
    groundingVersion: buildGroundingVersion(groundingStyles),
    minimumStatus: options.minimumStatus,
    datasetStatus: {
      approved,
      researchDraft: groundingStyles.length - approved,
      aiResearchPassDate: METHODOLOGY_AI_RESEARCH_PASS_DATE,
      note: DATASET_STATUS_NOTE,
    },
    styles: groundingStyles,
    sources,
  };
}

export function serializeGroundingContext(context: GroundingContext): string {
  return JSON.stringify(context);
}

/** Every id an answer may cite. */
export function indexCitationIds(context: GroundingContext): ReadonlySet<string> {
  const ids = new Set<string>(context.sources.map(({ id }) => id));

  for (const style of context.styles) {
    for (const group of [
      style.claims,
      style.evaluations,
      style.productFit,
      style.relationships,
    ]) {
      for (const { id } of group) {
        ids.add(id);
      }
    }
  }

  return ids;
}
