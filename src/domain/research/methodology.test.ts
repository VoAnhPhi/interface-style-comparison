import { describe, expect, it } from "vitest";

import { PRODUCT_CONTEXTS } from "./context";
import { modernSaasResearchStyle } from "./data/modernSaas";
import type { CoreEvaluationSet, ExtendedEvaluationSet, ProductFit } from "./evaluation";
import {
  METHODOLOGY_ANCHOR_IDS,
  METHODOLOGY_CLAIM_TYPES,
  METHODOLOGY_COMPARISON_RULES,
  METHODOLOGY_COMPLEXITY_LEVELS,
  METHODOLOGY_COMPLEXITY_SCALE_ID,
  METHODOLOGY_CONTENT_STATUSES,
  METHODOLOGY_CONTEXT_DOMAINS,
  METHODOLOGY_CRITERIA,
  METHODOLOGY_DATASET_STATUS_ID,
  METHODOLOGY_EVALUATION_LEVELS,
  METHODOLOGY_EVIDENCE_STRENGTHS,
  METHODOLOGY_LIMITATIONS,
  METHODOLOGY_PRODUCT_CONTEXTS,
  METHODOLOGY_PRODUCT_FIT_LEVELS,
  METHODOLOGY_RESEARCH_LAYER_IDS,
  METHODOLOGY_REVIEW_STATUSES,
  METHODOLOGY_SECTION_IDS,
  METHODOLOGY_SECTIONS,
  METHODOLOGY_SOURCE_TYPES,
  getClaimTypeAnchorId,
  getComplexityLevelAnchorId,
  getContentStatusAnchorId,
  getCriterionAnchorId,
  getEvaluationLevelAnchorId,
  getEvidenceStrengthAnchorId,
  getProductContextAnchorId,
  getProductFitLevelAnchorId,
  getResearchLayerAnchorId,
  getSourceTypeAnchorId,
  getVersionFieldAnchorId,
  summarizeMethodologyDataset,
  type MethodologyTerm,
} from "./methodology";
import type { ResearchStyle, ResearchVersion } from "./style";
import {
  CLAIM_TYPES,
  COMPLEXITY_LEVELS,
  CONTENT_STATUSES,
  EVALUATION_CRITERIA,
  EVALUATION_LEVELS,
  EVIDENCE_STRENGTHS,
  PRODUCT_FIT_LEVELS,
  PRODUCT_PLATFORMS,
  PRODUCT_TYPES,
  RESEARCH_SOURCE_TYPES,
  REVIEW_STATUSES,
  USAGE_CONTEXTS,
  type ContentStatus,
  type CoreEvaluationCriterion,
  type EvaluationLevel,
  type ProductFitLevel,
  type ReviewStatus,
} from "./vocabulary";

const KEBAB_CASE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const VERSION_FIELDS = [
  "schemaVersion",
  "contentVersion",
  "updatedAt",
] as const satisfies readonly (keyof ResearchVersion)[];

type VocabularyTerms = {
  name: string;
  terms: readonly MethodologyTerm[];
  vocabulary: readonly string[];
  anchorIds: readonly string[];
};

const VOCABULARY_TERMS: readonly VocabularyTerms[] = [
  {
    name: "criterion",
    terms: METHODOLOGY_CRITERIA,
    vocabulary: EVALUATION_CRITERIA,
    anchorIds: EVALUATION_CRITERIA.map(getCriterionAnchorId),
  },
  {
    name: "evaluation level",
    terms: METHODOLOGY_EVALUATION_LEVELS,
    vocabulary: EVALUATION_LEVELS,
    anchorIds: EVALUATION_LEVELS.map(getEvaluationLevelAnchorId),
  },
  {
    name: "complexity level",
    terms: METHODOLOGY_COMPLEXITY_LEVELS,
    vocabulary: COMPLEXITY_LEVELS,
    anchorIds: COMPLEXITY_LEVELS.map(getComplexityLevelAnchorId),
  },
  {
    name: "product context",
    terms: METHODOLOGY_PRODUCT_CONTEXTS,
    vocabulary: PRODUCT_TYPES,
    anchorIds: PRODUCT_TYPES.map(getProductContextAnchorId),
  },
  {
    name: "product fit level",
    terms: METHODOLOGY_PRODUCT_FIT_LEVELS,
    vocabulary: PRODUCT_FIT_LEVELS,
    anchorIds: PRODUCT_FIT_LEVELS.map(getProductFitLevelAnchorId),
  },
  {
    name: "claim type",
    terms: METHODOLOGY_CLAIM_TYPES,
    vocabulary: CLAIM_TYPES,
    anchorIds: CLAIM_TYPES.map(getClaimTypeAnchorId),
  },
  {
    name: "evidence strength",
    terms: METHODOLOGY_EVIDENCE_STRENGTHS,
    vocabulary: EVIDENCE_STRENGTHS,
    anchorIds: EVIDENCE_STRENGTHS.map(getEvidenceStrengthAnchorId),
  },
  {
    name: "content status",
    terms: METHODOLOGY_CONTENT_STATUSES,
    vocabulary: CONTENT_STATUSES,
    anchorIds: CONTENT_STATUSES.map(getContentStatusAnchorId),
  },
  {
    name: "review status",
    terms: METHODOLOGY_REVIEW_STATUSES,
    vocabulary: REVIEW_STATUSES,
    anchorIds: REVIEW_STATUSES.map(getContentStatusAnchorId),
  },
];

describe("Spec 3 methodology definitions and anchors", () => {
  it.each(VOCABULARY_TERMS)(
    "defines each $name once, in vocabulary order, at its helper's anchor",
    ({ terms, vocabulary, anchorIds }) => {
      expect(terms.map(({ value }) => value)).toEqual(vocabulary);
      expect(terms.map(({ anchorId }) => anchorId)).toEqual(anchorIds);

      for (const term of terms) {
        expect(term.label.trim()).not.toBe("");
        expect(term.meaning.trim()).not.toBe("");
      }
    },
  );

  it("builds each anchor id from a stable prefix and the controlled value", () => {
    expect(getCriterionAnchorId("usability")).toBe("criterion-usability");
    expect(getEvaluationLevelAnchorId("not-evaluated")).toBe("evaluation-level-not-evaluated");
    expect(getComplexityLevelAnchorId("very-high")).toBe("complexity-level-very-high");
    expect(getProductContextAnchorId("dashboard-admin")).toBe("product-context-dashboard-admin");
    expect(getProductFitLevelAnchorId("use-selectively")).toBe("product-fit-level-use-selectively");
    expect(getClaimTypeAnchorId("documented-fact")).toBe("claim-type-documented-fact");
    expect(getSourceTypeAnchorId("official-documentation")).toBe(
      "source-type-official-documentation",
    );
    expect(getEvidenceStrengthAnchorId("insufficient")).toBe("evidence-strength-insufficient");
    expect(getContentStatusAnchorId("under-review")).toBe("status-under-review");
    expect(getContentStatusAnchorId("research-reviewed")).toBe("status-research-reviewed");
    expect(getResearchLayerAnchorId("demo-implementation")).toBe("layer-demo-implementation");
    expect(VERSION_FIELDS.map(getVersionFieldAnchorId)).toEqual([
      "version-field-schema-version",
      "version-field-content-version",
      "version-field-updated-at",
    ]);
  });

  it("renders every anchor id exactly once, in kebab-case", () => {
    const duplicates = METHODOLOGY_ANCHOR_IDS.filter(
      (anchorId, index) => METHODOLOGY_ANCHOR_IDS.indexOf(anchorId) !== index,
    );

    expect(duplicates).toEqual([]);
    expect(METHODOLOGY_ANCHOR_IDS.filter((anchorId) => !KEBAB_CASE.test(anchorId))).toEqual([]);
  });

  it("lists every anchor id an exported helper can build", () => {
    const helperOutputs = [
      ...EVALUATION_CRITERIA.map(getCriterionAnchorId),
      ...EVALUATION_LEVELS.map(getEvaluationLevelAnchorId),
      ...COMPLEXITY_LEVELS.map(getComplexityLevelAnchorId),
      ...PRODUCT_TYPES.map(getProductContextAnchorId),
      ...PRODUCT_FIT_LEVELS.map(getProductFitLevelAnchorId),
      ...CLAIM_TYPES.map(getClaimTypeAnchorId),
      ...RESEARCH_SOURCE_TYPES.map(getSourceTypeAnchorId),
      ...EVIDENCE_STRENGTHS.map(getEvidenceStrengthAnchorId),
      ...[...CONTENT_STATUSES, ...REVIEW_STATUSES].map(getContentStatusAnchorId),
      ...METHODOLOGY_RESEARCH_LAYER_IDS.map(getResearchLayerAnchorId),
      ...VERSION_FIELDS.map(getVersionFieldAnchorId),
    ];

    expect(helperOutputs.filter((anchorId) => !METHODOLOGY_ANCHOR_IDS.includes(anchorId))).toEqual(
      [],
    );
  });

  it("points every see-also link at an anchor the page renders", () => {
    const links = [
      ...METHODOLOGY_CRITERIA,
      ...METHODOLOGY_EVALUATION_LEVELS,
      ...METHODOLOGY_COMPLEXITY_LEVELS,
      ...METHODOLOGY_PRODUCT_CONTEXTS,
      ...METHODOLOGY_PRODUCT_FIT_LEVELS,
      ...METHODOLOGY_CLAIM_TYPES,
      ...METHODOLOGY_SOURCE_TYPES,
      ...METHODOLOGY_EVIDENCE_STRENGTHS,
      ...METHODOLOGY_CONTENT_STATUSES,
      ...METHODOLOGY_REVIEW_STATUSES,
      ...METHODOLOGY_COMPARISON_RULES,
      ...METHODOLOGY_LIMITATIONS,
    ].flatMap(({ seeAlso }) => seeAlso ?? []);

    expect(links.length).toBeGreaterThan(0);
    expect(
      links.filter(({ anchorId }) => !METHODOLOGY_ANCHOR_IDS.includes(anchorId)),
    ).toEqual([]);
  });

  it("keeps the published section ids and page-level anchors stable", () => {
    expect(METHODOLOGY_SECTION_IDS).toEqual({
      workflow: "research-workflow",
      threeLayerRule: "three-layer-rule",
      criteria: "evaluation-criteria",
      evaluationLevels: "evaluation-levels",
      productFitLevels: "product-fit-levels",
      claimTypes: "claim-types",
      sourceTypes: "source-types",
      evidenceStrength: "evidence-strength",
      contentStatus: "content-status",
      comparisonRules: "comparison-rules",
      limitations: "limitations",
      versioning: "versioning",
      productContexts: "product-contexts",
      sameContextSpecimens: "same-context-specimens",
    });
    expect(METHODOLOGY_DATASET_STATUS_ID).toBe("dataset-status");
    expect(METHODOLOGY_COMPLEXITY_SCALE_ID).toBe("complexity-scale");
    expect(METHODOLOGY_SECTIONS.map(({ id }) => id).sort()).toEqual(
      Object.values(METHODOLOGY_SECTION_IDS).sort(),
    );
  });
});

describe("Spec 3 methodology criteria, sources, and contexts", () => {
  it("lists the six core criteria first, then the four extended criteria", () => {
    expect(METHODOLOGY_CRITERIA.map(({ value, status }) => [value, status])).toEqual([
      ["usability", "core"],
      ["accessibility", "core"],
      ["implementation-complexity", "core"],
      ["scalability", "core"],
      ["information-density", "core"],
      ["visual-expression", "core"],
      ["maintainability", "extended"],
      ["performance-risk", "extended"],
      ["responsive-adaptability", "extended"],
      ["brand-distinctiveness", "extended"],
    ]);

    for (const criterion of METHODOLOGY_CRITERIA) {
      expect(criterion.considers.length).toBeGreaterThan(0);
      expect(criterion.note ?? "").not.toMatch(/deferred/i);
    }

    const complexity = METHODOLOGY_CRITERIA.find(
      ({ value }) => value === "implementation-complexity",
    );

    expect(complexity?.seeAlso?.map(({ anchorId }) => anchorId)).toEqual([
      METHODOLOGY_COMPLEXITY_SCALE_ID,
    ]);
  });

  it("ranks source types by the documented priority, historical and academic sharing fourth", () => {
    expect(METHODOLOGY_SOURCE_TYPES.map(({ value, priority }) => [value, priority])).toEqual([
      ["official-documentation", 1],
      ["design-system-documentation", 2],
      ["production-reference", 3],
      ["historical-source", 4],
      ["academic-source", 4],
      ["industry-analysis", 5],
      ["community-source", 6],
    ]);

    for (const sourceType of METHODOLOGY_SOURCE_TYPES) {
      expect(sourceType.anchorId).toBe(getSourceTypeAnchorId(sourceType.value));
      expect(sourceType.label.trim()).not.toBe("");
      expect(sourceType.meaning.trim()).not.toBe("");
    }
  });

  it("describes each product context straight from PRODUCT_CONTEXTS", () => {
    expect(METHODOLOGY_PRODUCT_CONTEXTS).toHaveLength(PRODUCT_CONTEXTS.length);

    METHODOLOGY_PRODUCT_CONTEXTS.forEach((term, index) => {
      const context = PRODUCT_CONTEXTS[index];

      expect(term.value).toBe(context.id);
      expect(term.label).toBe(context.name);
      expect(term.meaning).toBe(context.purpose);
      expect(term.usageContextHints.map(({ value }) => value)).toEqual(context.usageContextHints);
    });

    const domains = new Map(
      METHODOLOGY_CONTEXT_DOMAINS.map(({ id, values }) => [id, values]),
    );
    const usageLabels = new Map(
      domains.get("usage-context")?.map(({ value, label }) => [value, label]),
    );

    expect(domains.get("product-type")).toEqual(
      PRODUCT_CONTEXTS.map(({ id, name }) => ({ value: id, label: name })),
    );
    expect(domains.get("product-platform")?.map(({ value }) => value)).toEqual(PRODUCT_PLATFORMS);
    expect(domains.get("usage-context")?.map(({ value }) => value)).toEqual(USAGE_CONTEXTS);

    for (const hint of METHODOLOGY_PRODUCT_CONTEXTS.flatMap(({ usageContextHints }) => usageContextHints)) {
      expect(hint.label).toBe(usageLabels.get(hint.value));
    }
  });
});

type QualitativeCriterion =
  | Exclude<CoreEvaluationCriterion, "implementation-complexity">
  | Exclude<ExtendedEvaluationSet[keyof ExtendedEvaluationSet]["criterion"], "performance-risk">;

type FixtureRecord = {
  id: string;
  contentStatus: ContentStatus;
  reviewStatus: ReviewStatus;
  version: ResearchVersion;
  levels?: Partial<Record<QualitativeCriterion, EvaluationLevel>>;
  fitLevels: readonly ProductFitLevel[];
};

function fixtureStyle({
  id,
  contentStatus,
  reviewStatus,
  version,
  levels = {},
  fitLevels,
}: FixtureRecord): ResearchStyle {
  const base = modernSaasResearchStyle;
  const evaluations: CoreEvaluationSet = {
    usability: { ...base.evaluations.usability, level: levels.usability ?? "strong" },
    accessibility: { ...base.evaluations.accessibility, level: levels.accessibility ?? "strong" },
    "implementation-complexity": { ...base.evaluations["implementation-complexity"], level: "medium" },
    scalability: { ...base.evaluations.scalability, level: levels.scalability ?? "strong" },
    "information-density": {
      ...base.evaluations["information-density"],
      level: levels["information-density"] ?? "strong",
    },
    "visual-expression": {
      ...base.evaluations["visual-expression"],
      level: levels["visual-expression"] ?? "strong",
    },
  };
  const extendedEvaluations: ExtendedEvaluationSet = {
    maintainability: { ...base.extendedEvaluations.maintainability, level: levels.maintainability ?? "strong" },
    "performance-risk": { ...base.extendedEvaluations["performance-risk"], level: "medium" },
    "responsive-adaptability": {
      ...base.extendedEvaluations["responsive-adaptability"],
      level: levels["responsive-adaptability"] ?? "strong",
    },
    "brand-distinctiveness": {
      ...base.extendedEvaluations["brand-distinctiveness"],
      level: levels["brand-distinctiveness"] ?? "strong",
    },
  };
  const productFit: ProductFit[] = fitLevels.map((level, index) => ({
    ...base.productFit[index],
    level,
  }));

  return {
    ...base,
    id,
    slug: id,
    review: { contentStatus, reviewStatus, version: "1.0.0" },
    version,
    evaluations,
    extendedEvaluations,
    productFit,
  };
}

const MIXED_RECORDS: readonly ResearchStyle[] = [
  fixtureStyle({
    id: "reviewed-with-gaps",
    contentStatus: "under-review",
    reviewStatus: "research-reviewed",
    version: { schemaVersion: "1.0.0", contentVersion: "1.2.0", updatedAt: "2026-10-04" },
    levels: {
      usability: "not-evaluated",
      scalability: "not-evaluated",
      "visual-expression": "not-applicable",
    },
    fitLevels: [
      "high",
      "not-evaluated",
      "medium",
      "low",
      "not-evaluated",
      "excellent",
      "use-selectively",
      "not-recommended",
      "high",
      "medium",
    ],
  }),
  fixtureStyle({
    id: "approved-complete",
    contentStatus: "published",
    reviewStatus: "approved",
    version: { schemaVersion: "1.0.0", contentVersion: "1.10.0", updatedAt: "2026-08-01" },
    levels: { accessibility: "moderate", "information-density": "weak" },
    fitLevels: [
      "excellent",
      "high",
      "medium",
      "low",
      "use-selectively",
      "not-recommended",
      "high",
      "medium",
      "low",
      "excellent",
    ],
  }),
  fixtureStyle({
    id: "draft-partial",
    contentStatus: "draft",
    reviewStatus: "not-reviewed",
    version: { schemaVersion: "2.0.0", contentVersion: "1.2.0", updatedAt: "2026-09-15" },
    levels: {
      "information-density": "not-evaluated",
      accessibility: "not-applicable",
      "brand-distinctiveness": "not-evaluated",
    },
    fitLevels: ["not-evaluated", "not-evaluated"],
  }),
  fixtureStyle({
    id: "reviewed-complete",
    contentStatus: "under-review",
    reviewStatus: "research-reviewed",
    version: { schemaVersion: "1.0.0", contentVersion: "1.2.0", updatedAt: "2026-09-20" },
    fitLevels: [
      "high",
      "high",
      "medium",
      "medium",
      "low",
      "low",
      "use-selectively",
      "excellent",
      "not-recommended",
      "not-evaluated",
    ],
  }),
];

describe("summarizeMethodologyDataset", () => {
  it("counts a mixed set of records by status, version, update date, and research gap", () => {
    expect(summarizeMethodologyDataset(MIXED_RECORDS)).toEqual({
      recordCount: 4,
      contentStatuses: [
        { value: "draft", count: 1 },
        { value: "under-review", count: 2 },
        { value: "published", count: 1 },
        { value: "incomplete", count: 0 },
        { value: "needs-update", count: 0 },
        { value: "archived", count: 0 },
      ],
      reviewStatuses: [
        { value: "not-reviewed", count: 1 },
        { value: "research-reviewed", count: 2 },
        { value: "content-reviewed", count: 0 },
        { value: "implementation-reviewed", count: 0 },
        { value: "approved", count: 1 },
      ],
      schemaVersions: [
        { value: "2.0.0", count: 1 },
        { value: "1.0.0", count: 3 },
      ],
      contentVersions: [
        { value: "1.10.0", count: 1 },
        { value: "1.2.0", count: 3 },
      ],
      earliestUpdatedAt: "2026-08-01",
      latestUpdatedAt: "2026-10-04",
      coreEvaluationCount: 24,
      notEvaluatedCoreEvaluationCount: 3,
      notApplicableCoreEvaluationCount: 2,
      extendedEvaluationCount: 16,
      notEvaluatedExtendedEvaluationCount: 1,
      productFitCount: 32,
      notEvaluatedProductFitCount: 5,
    });
  });

  it("reports every status at zero and no versions or dates for an empty dataset", () => {
    expect(summarizeMethodologyDataset([])).toEqual({
      recordCount: 0,
      contentStatuses: CONTENT_STATUSES.map((value) => ({ value, count: 0 })),
      reviewStatuses: REVIEW_STATUSES.map((value) => ({ value, count: 0 })),
      schemaVersions: [],
      contentVersions: [],
      earliestUpdatedAt: null,
      latestUpdatedAt: null,
      coreEvaluationCount: 0,
      notEvaluatedCoreEvaluationCount: 0,
      notApplicableCoreEvaluationCount: 0,
      extendedEvaluationCount: 0,
      notEvaluatedExtendedEvaluationCount: 0,
      productFitCount: 0,
      notEvaluatedProductFitCount: 0,
    });
  });
});
