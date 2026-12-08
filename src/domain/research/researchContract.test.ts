import { existsSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { normalizedResearchStyles } from "./catalog";
import type { ResearchClaim, ResearchSource, ReviewMetadata } from "./evidence";
import { filterResearchStyles, parseExplorerFilters } from "./explorer";
import { SCORE_PATTERNS } from "./qualitativeText";
import type { StyleRelationship } from "./relationships";
import { type ResearchStyle, validateResearchStyle } from "./style";
import {
  CORE_EVALUATION_CRITERIA,
  EXTENDED_EVALUATION_CRITERIA,
  PRODUCT_TYPES,
  type StyleRelationshipType,
  VISUAL_DNA_DIMENSIONS,
} from "./vocabulary";

const REPO_ROOT = new URL("../../../", import.meta.url);
const CATALOG_IDS: ReadonlySet<string> = new Set(normalizedResearchStyles.map(({ id }) => id));
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const EM_DASH = String.fromCharCode(0x2014);
/** ADR 0012 records researched but not yet approved by the owner; an id leaves this set when the owner approves it. */
const AWAITING_OWNER_REVIEW: ReadonlySet<string> = new Set<string>([]);

const IMPLIES_CAUSATION = {
  "influenced-by": true,
  influenced: true,
  "reacted-against": true,
  revives: true,
  "revived-by": true,
  "related-to": false,
  "shares-principles-with": false,
  "often-combined-with": false,
  "evolved-alongside": false,
} as const satisfies Record<StyleRelationshipType, boolean>;

type Assessment = {
  path: string;
  level: string;
  reason: string;
  strengths: readonly string[];
  risks: readonly string[];
  conditions: readonly string[];
};

type EvidenceReference = { path: string; sourceId: string };

type EvidenceKind = "evaluation" | "product-fit" | "relationship";

type EvidenceSlot = {
  kind: EvidenceKind;
  appendedPath: string;
  append: (sourceId: string) => ResearchStyle;
};

type TextEntry = { path: string; text: string };

function violations(check: (style: ResearchStyle) => string[]): string[] {
  return normalizedResearchStyles.flatMap(check);
}

function findStyle(id: string): ResearchStyle {
  const style = normalizedResearchStyles.find((candidate) => candidate.id === id);

  if (!style) throw new Error(`Missing catalog record: ${id}`);
  return style;
}

function assessments(style: ResearchStyle): Assessment[] {
  return [
    ...CORE_EVALUATION_CRITERIA.map((criterion) => ({
      ...style.evaluations[criterion],
      path: `evaluations.${criterion}`,
    })),
    ...EXTENDED_EVALUATION_CRITERIA.map((criterion) => ({
      ...style.extendedEvaluations[criterion],
      path: `extendedEvaluations.${criterion}`,
    })),
    ...style.productFit.map((fit) => ({ ...fit, path: `productFit.${fit.productType}` })),
  ];
}

function evidenceReferences(style: ResearchStyle): EvidenceReference[] {
  return [
    ...CORE_EVALUATION_CRITERIA.flatMap((criterion) => style.evaluations[criterion].evidence
      .map((sourceId) => ({ path: `evaluations.${criterion}`, sourceId }))),
    ...EXTENDED_EVALUATION_CRITERIA.flatMap((criterion) => style.extendedEvaluations[criterion].evidence
      .map((sourceId) => ({ path: `extendedEvaluations.${criterion}`, sourceId }))),
    ...style.productFit.flatMap(({ productType, evidence }) => evidence
      .map((sourceId) => ({ path: `productFit.${productType}`, sourceId }))),
    ...style.relationships.flatMap(({ id, sourceIds }) => sourceIds
      .map((sourceId) => ({ path: `relationships.${id}`, sourceId }))),
  ];
}

function localRendererReferences(style: ResearchStyle): ResearchSource[] {
  return style.sources.filter(({ type, url, localReference }) =>
    type === "production-reference" && url === undefined && localReference !== undefined);
}

function evidenceSlots(style: ResearchStyle): EvidenceSlot[] {
  return [
    ...CORE_EVALUATION_CRITERIA.map((criterion): EvidenceSlot => {
      const evaluation = style.evaluations[criterion];

      return {
        kind: "evaluation",
        appendedPath: `${style.id}.evaluations.${criterion}.evidence[${evaluation.evidence.length}]`,
        append: (sourceId) => ({
          ...style,
          evaluations: {
            ...style.evaluations,
            [criterion]: { ...evaluation, evidence: [...evaluation.evidence, sourceId] },
          },
        }) as ResearchStyle,
      };
    }),
    ...EXTENDED_EVALUATION_CRITERIA.map((criterion): EvidenceSlot => {
      const evaluation = style.extendedEvaluations[criterion];

      return {
        kind: "evaluation",
        appendedPath: `${style.id}.extendedEvaluations.${criterion}.evidence[${evaluation.evidence.length}]`,
        append: (sourceId) => ({
          ...style,
          extendedEvaluations: {
            ...style.extendedEvaluations,
            [criterion]: { ...evaluation, evidence: [...evaluation.evidence, sourceId] },
          },
        }) as ResearchStyle,
      };
    }),
    ...style.productFit.map((fit, index): EvidenceSlot => ({
      kind: "product-fit",
      appendedPath: `${style.id}.productFit[${index}].evidence[${fit.evidence.length}]`,
      append: (sourceId) => ({
        ...style,
        productFit: style.productFit.map((entry) =>
          entry === fit ? { ...fit, evidence: [...fit.evidence, sourceId] } : entry),
      }),
    })),
    ...style.relationships.map((relationship, index): EvidenceSlot => ({
      kind: "relationship",
      appendedPath: `${style.id}.relationships[${index}].sourceIds[${relationship.sourceIds.length}]`,
      append: (sourceId) => ({
        ...style,
        relationships: style.relationships.map((entry) =>
          entry === relationship ? { ...relationship, sourceIds: [...relationship.sourceIds, sourceId] } : entry),
      }),
    })),
  ];
}

function sourceIdOfAnotherRecord(style: ResearchStyle): string {
  const ownIds = new Set(style.sources.map(({ id }) => id));
  const foreign = normalizedResearchStyles
    .flatMap(({ sources }) => sources)
    .find(({ id }) => !ownIds.has(id));

  if (!foreign) throw new Error(`No source outside ${style.id}`);
  return foreign.id;
}

function reviewProblems(
  review: ReviewMetadata,
  expected: Pick<ReviewMetadata, "contentStatus" | "reviewStatus">,
): string[] {
  return [
    review.contentStatus === expected.contentStatus ? "" : `contentStatus is ${review.contentStatus}`,
    review.reviewStatus === expected.reviewStatus ? "" : `reviewStatus is ${review.reviewStatus}`,
    review.reviewedBy?.trim() ? "" : "reviewedBy is missing",
    ISO_DATE.test(review.reviewedAt ?? "") ? "" : "reviewedAt is missing",
  ].filter(Boolean);
}

function namesMissingEvidence(reason: string): boolean {
  return /\b(?:no|not|without|missing|lacks?|lacking|insufficient|absent|unavailable|pending)\b/i.test(reason)
    && /\b(?:evidence|research|sources?|stud(?:y|ies)|data|observations?|references?)\b/i.test(reason);
}

function isReasonedLevel(reason: string): boolean {
  return reason.trim().split(/\s+/).length >= 6
    && !/\b(?:not (?:yet )?evaluated|insufficient (?:evidence|research|data)|to be determined|tbd|placeholder|unknown data)\b/i
      .test(reason);
}

function readsAsScore(text: string): boolean {
  return SCORE_PATTERNS.some((pattern) => pattern.test(text));
}

function collectStrings(value: unknown, path: string): TextEntry[] {
  if (typeof value === "string") return [{ path, text: value }];
  if (Array.isArray(value)) return value.flatMap((item, index) => collectStrings(item, `${path}[${index}]`));
  if (typeof value === "object" && value !== null) {
    return Object.entries(value).flatMap(([key, item]) => collectStrings(item, `${path}.${key}`));
  }
  return [];
}

function explorerMatches(search: string): string[] {
  return filterResearchStyles(normalizedResearchStyles, parseExplorerFilters(search)).map(({ id }) => id);
}

function withCorroboratedClaim(style: ResearchStyle, sourceCount: number) {
  const index = style.claims.findIndex(({ claimType, sourceIds }) =>
    sourceIds.length >= Math.max(sourceCount, 1) && (sourceCount > 0 || claimType !== "documented-fact"));
  const claim = style.claims[index];

  if (!claim) throw new Error(`${style.id} has no claim to corroborate with ${sourceCount} sources`);

  const broken: ResearchStyle = {
    ...style,
    claims: style.claims.map((entry): ResearchClaim => entry === claim
      ? { ...claim, evidenceStrength: "corroborated", sourceIds: claim.sourceIds.slice(0, sourceCount) }
      : entry),
  };

  return { broken, path: `${style.id}.evidence.claims[${index}].evidenceStrength` };
}

describe("Spec 3 research data contract", () => {
  describe("evidence references", () => {
    it("resolves every evaluation, product-fit, and relationship evidence id to a source of the same record", () => {
      expect(violations((style) => {
        const sourceIds = new Set(style.sources.map(({ id }) => id));

        return evidenceReferences(style)
          .filter(({ sourceId }) => !sourceIds.has(sourceId))
          .map(({ path, sourceId }) => `${style.id}.${path}: ${sourceId}`);
      })).toEqual([]);
    });

    it.each(["evaluation", "product-fit", "relationship"] as const)(
      "rejects %s evidence that cites a source of another record",
      (kind) => {
        for (const style of normalizedResearchStyles) {
          const foreignSourceId = sourceIdOfAnotherRecord(style);

          for (const slot of evidenceSlots(style).filter((candidate) => candidate.kind === kind)) {
            expect(validateResearchStyle(slot.append(foreignSourceId), CATALOG_IDS, style.id)).toEqual([
              expect.objectContaining({ code: "invalid-reference", path: slot.appendedPath }),
            ]);
          }
        }
      },
    );

    it("cites the local renderer reference only from implementation-choice claims, never from other evidence", () => {
      expect(violations((style) => {
        const localIds = new Set(localRendererReferences(style).map(({ id }) => id));

        return [
          ...style.claims
            .filter(({ claimType, sourceIds }) =>
              claimType !== "implementation-choice" && sourceIds.some((sourceId) => localIds.has(sourceId)))
            .map(({ id, claimType }) => `${style.id}: claim ${id} is ${claimType}`),
          ...evidenceReferences(style)
            .filter(({ sourceId }) => localIds.has(sourceId))
            .map(({ path, sourceId }) => `${style.id}.${path}: ${sourceId}`),
        ];
      })).toEqual([]);
    });

    it("cites every source from at least one claim or relationship so each source card lists what it supports", () => {
      expect(violations((style) => style.sources
        .filter(({ id }) => ![...style.claims, ...style.relationships].some(({ sourceIds }) => sourceIds.includes(id)))
        .map(({ id }) => `${style.id}: ${id}`))).toEqual([]);
    });
  });

  describe("review state and sources", () => {
    it("marks only the record approved by the owner and keeps the research pass on every source and claim", () => {
      const approved = { contentStatus: "published", reviewStatus: "approved" } as const;
      const researched = { contentStatus: "under-review", reviewStatus: "research-reviewed" } as const;

      expect(violations((style) => [
        { owner: style.id, review: style.review, expected: AWAITING_OWNER_REVIEW.has(style.id) ? researched : approved },
        ...style.sources.map(({ id, review }) => ({ owner: id, review, expected: researched })),
        ...style.claims.map(({ id, review }) => ({ owner: id, review, expected: researched })),
      ].flatMap(({ owner, review, expected }) =>
        reviewProblems(review, expected).map((problem) => `${style.id}: ${owner} ${problem}`)))).toEqual([]);
    });

    it("cites at least three external https sources per record", () => {
      expect(violations((style) => {
        const external = style.sources.filter(({ url }) => url !== undefined);

        return [
          ...external
            .filter(({ url }) => !url?.startsWith("https://"))
            .map(({ id, url }) => `${style.id}: ${id} uses ${url}`),
          ...(external.length >= 3
            ? []
            : [`${style.id}: ${external.length} external sources`]),
        ];
      })).toEqual([]);
    });

    it("cites exactly one local renderer reference whose files exist", () => {
      expect(violations((style) => {
        const references = localRendererReferences(style);

        if (references.length !== 1) return [`${style.id}: ${references.length} local renderer references`];

        const paths = references[0].localReference?.match(/\bsrc\/[\w./-]+\.[a-z]+\b/g) ?? [];

        return [
          ...(paths.some((path) => path.startsWith("src/components/dossiers/"))
            ? []
            : [`${style.id}: ${references[0].id} names no dossier renderer`]),
          ...paths
            .filter((path) => !existsSync(new URL(path, REPO_ROOT)))
            .map((path) => `${style.id}: ${path} does not exist`),
        ];
      })).toEqual([]);
    });
  });

  describe("evaluation and product fit", () => {
    it("names the missing evidence for every not-evaluated level and reasons every moderate level", () => {
      expect(violations((style) => assessments(style).flatMap(({ path, level, reason }) => {
        if (level === "not-evaluated" && !namesMissingEvidence(reason)) {
          return [`${style.id}.${path}: not-evaluated without naming the missing evidence`];
        }
        if (level === "moderate" && !isReasonedLevel(reason)) {
          return [`${style.id}.${path}: moderate without a reason`];
        }
        return [];
      }))).toEqual([]);
    });

    it("lists each of the ten product types exactly once in product fit", () => {
      expect(violations((style) => [
        ...PRODUCT_TYPES
          .map((productType) => ({
            productType,
            count: style.productFit.filter((fit) => fit.productType === productType).length,
          }))
          .filter(({ count }) => count !== 1)
          .map(({ productType, count }) => `${style.id}: ${productType} appears ${count} times`),
        ...(style.productFit.length === PRODUCT_TYPES.length
          ? []
          : [`${style.id}: ${style.productFit.length} product fits`]),
      ])).toEqual([]);
    });

    it("keeps strengths, risks, conditions, and limitations free of duplicate entries", () => {
      expect(violations((style) => [
        ...assessments(style).flatMap(({ path, strengths, risks, conditions }) => [
          { path: `${path}.strengths`, values: strengths },
          { path: `${path}.risks`, values: risks },
          { path: `${path}.conditions`, values: conditions },
        ]),
        ...style.sources.map(({ id, limitations }) => ({ path: `sources.${id}.limitations`, values: limitations })),
      ]
        .filter(({ values }) => new Set(values).size !== values.length)
        .map(({ path }) => `${style.id}.${path}`))).toEqual([]);
    });
  });

  describe("relationships", () => {
    it("stores each relationship on its source record and targets another catalog style", () => {
      expect(violations((style) => style.relationships.flatMap(({ id, sourceStyleId, targetStyleId }) => [
        ...(sourceStyleId === style.id ? [] : [`${style.id}: ${id} has source ${sourceStyleId}`]),
        ...(CATALOG_IDS.has(targetStyleId) && targetStyleId !== style.id
          ? []
          : [`${style.id}: ${id} targets ${targetStyleId}`]),
      ]))).toEqual([]);
    });

    it("gives related-to edges an interpretation note and no evolution event", () => {
      expect(violations((style) => style.relationships
        .filter(({ type }) => type === "related-to")
        .filter(({ interpretationNote, evolutionEventId }) =>
          !interpretationNote?.trim() || evolutionEventId !== undefined)
        .map(({ id }) => `${style.id}: ${id}`))).toEqual([]);
    });

    it("cites at least one source for every causal relationship", () => {
      expect(violations((style) => style.relationships
        .filter(({ type, sourceIds }) => IMPLIES_CAUSATION[type] && sourceIds.length === 0)
        .map(({ id, type }) => `${style.id}: ${id} (${type})`))).toEqual([]);
    });

    it("stores causation between two styles once instead of mirroring it on both records", () => {
      const causalEdgesByPair = new Map<string, string[]>();
      const relationships: StyleRelationship[] = normalizedResearchStyles
        .flatMap((style) => style.relationships);

      for (const { id, type, sourceStyleId, targetStyleId } of relationships) {
        if (!IMPLIES_CAUSATION[type]) continue;

        const pair = [sourceStyleId, targetStyleId].sort().join(" + ");
        causalEdgesByPair.set(pair, [...(causalEdgesByPair.get(pair) ?? []), id]);
      }

      expect([...causalEdgesByPair].filter(([, ids]) => ids.length > 1)).toEqual([]);
    });

    it("records flat-design reacting against skeuomorphism and stores the reverse edge as related-to", () => {
      const typesBetween = (sourceId: string, targetId: string) => findStyle(sourceId).relationships
        .filter(({ targetStyleId }) => targetStyleId === targetId)
        .map(({ type }) => type);

      expect(typesBetween("flat-design", "skeuomorphism")).toEqual(["reacted-against"]);
      expect(typesBetween("skeuomorphism", "flat-design")).toEqual(["related-to"]);
    });
  });

  describe("Visual DNA", () => {
    it("never backs a Visual DNA level with an implementation-choice claim", () => {
      expect(violations((style) => VISUAL_DNA_DIMENSIONS.flatMap((dimension) => {
        const { claimId } = style.visualDNA[dimension];
        const claim = style.claims.find(({ id }) => id === claimId);

        return claim?.claimType === "implementation-choice" ? [`${style.id}.visualDNA.${dimension}: ${claimId}`] : [];
      }))).toEqual([]);
    });
  });

  describe("content hygiene", () => {
    it("keeps U+2014 out of every string in every record", () => {
      expect(violations((style) => collectStrings(style, style.id)
        .filter(({ text }) => text.includes(EM_DASH))
        .map(({ path }) => path))).toEqual([]);
    });

    it("keeps numeric scores, ratings, and fit percentages out of evaluation and product-fit text", () => {
      expect(violations((style) => assessments(style).flatMap(({ path, reason, strengths, risks, conditions }) => [
        { path: `${path}.reason`, text: reason },
        ...strengths.map((text, index) => ({ path: `${path}.strengths[${index}]`, text })),
        ...risks.map((text, index) => ({ path: `${path}.risks[${index}]`, text })),
        ...conditions.map((text, index) => ({ path: `${path}.conditions[${index}]`, text })),
      ])
        .filter(({ text }) => readsAsScore(text))
        .map(({ path, text }) => `${style.id}.${path}: ${text}`))).toEqual([]);
    });

    it("flags score phrasing without flagging contrast ratios, standard versions, or token values", () => {
      expect([
        "Scores 8/10 for dashboards",
        "Rated 4.5 out of 5 by reviewers",
        "An 85% fit for admin tools",
        "Accessibility: 70%",
        "A 4.2 star experience",
      ].filter((text) => !readsAsScore(text))).toEqual([]);
      expect([
        "Light text on saturated fills failing 4.5:1",
        "Buttons sit close to the WCAG 2.2 minimum target size",
        "An 8% hover layer is too faint to read as a state change",
        "Editorial framing differentiates premium or curated catalogs",
        "Meet 4.5:1 for text and 3:1 for every boundary",
      ].filter(readsAsScore)).toEqual([]);
    });
  });

  describe("pinned levels and identity", () => {
    it("lists material-fluent and flat-design under density=medium and neither under density=high", () => {
      expect(explorerMatches("?density=medium")).toEqual(expect.arrayContaining(["material-fluent", "flat-design"]));
      expect(explorerMatches("?density=high")).not.toContain("material-fluent");
      expect(explorerMatches("?density=high")).not.toContain("flat-design");
    });

    it("keeps editorial-portfolio at low density and high visual weight", () => {
      const { visualDNA } = findStyle("editorial-portfolio");

      expect([visualDNA.density.level, visualDNA["visual-weight"].level]).toEqual(["low", "high"]);
    });

    it("keeps neo-brutalism at medium density and very high visual weight", () => {
      const { visualDNA } = findStyle("neo-brutalism");

      expect([visualDNA.density.level, visualDNA["visual-weight"].level]).toEqual(["medium", "very-high"]);
    });

    it("matches claymorphism for era 2020s, low density, high visual weight, and emerging maturity", () => {
      expect(explorerMatches("?era=2020s&density=low&weight=high&maturity=emerging")).toContain("claymorphism");
    });

    it("pins the web20-gloss identity fields", () => {
      const style = findStyle("web20-gloss");

      expect({
        id: style.id,
        slug: style.slug,
        classifications: style.classifications,
        maturity: style.maturity,
        productionReadiness: style.productionReadiness,
        aliases: style.aliases,
        legacyRenderer: style.legacyRenderer,
      }).toEqual({
        id: "web20-gloss",
        slug: "web20-gloss",
        classifications: ["historical-movement"],
        maturity: "legacy",
        productionReadiness: "historical-reference",
        aliases: ["frutiger-aero", "web-2-0"],
        legacyRenderer: { rendererId: "web20-gloss", classification: "historical-reference" },
      });
    });
  });

  describe("corroborated evidence", () => {
    it("cites at least two distinct sources for every corroborated claim and relationship", () => {
      expect(violations((style) => [...style.claims, ...style.relationships]
        .filter(({ evidenceStrength, sourceIds }) => evidenceStrength === "corroborated" && new Set(sourceIds).size < 2)
        .map(({ id }) => `${style.id}: ${id}`))).toEqual([]);
    });

    it.each([
      ["a single source", 1],
      ["no source", 0],
    ] as const)("rejects a corroborated claim that cites %s", (_label, sourceCount) => {
      for (const style of normalizedResearchStyles) {
        const { broken, path } = withCorroboratedClaim(style, sourceCount);

        expect(validateResearchStyle(broken, CATALOG_IDS, style.id)).toEqual([
          expect.objectContaining({ code: "invalid-value", path }),
        ]);
      }
    });

    it("rejects a corroborated relationship that cites a single source", () => {
      for (const style of normalizedResearchStyles) {
        const index = style.relationships.findIndex(({ sourceIds }) => sourceIds.length > 0);
        const relationship = style.relationships[index];

        if (!relationship) continue;

        const broken: ResearchStyle = {
          ...style,
          relationships: style.relationships.map((entry): StyleRelationship => entry === relationship
            ? { ...relationship, evidenceStrength: "corroborated", sourceIds: relationship.sourceIds.slice(0, 1) }
            : entry),
        };

        expect(validateResearchStyle(broken, CATALOG_IDS, style.id)).toEqual([
          expect.objectContaining({
            code: "invalid-value",
            path: `${style.id}.relationships[${index}].evidenceStrength`,
          }),
        ]);
      }
    });

    it("rejects a corroborated claim that cites the same source twice", () => {
      for (const style of normalizedResearchStyles) {
        const { broken, path } = withCorroboratedClaim(style, 1);
        const duplicated: ResearchStyle = {
          ...broken,
          claims: broken.claims.map((entry): ResearchClaim => entry.sourceIds.length === 1 && entry.evidenceStrength === "corroborated"
            ? { ...entry, sourceIds: [entry.sourceIds[0], entry.sourceIds[0]] }
            : entry),
        };

        expect(validateResearchStyle(duplicated, CATALOG_IDS, style.id)).toEqual([
          expect.objectContaining({ code: "invalid-value", path }),
        ]);
      }
    });

    it("accepts a corroborated claim that cites two distinct sources", () => {
      for (const style of normalizedResearchStyles) {
        const { broken } = withCorroboratedClaim(style, 2);

        expect(validateResearchStyle(broken, CATALOG_IDS, style.id)).toEqual([]);
      }
    });
  });
});
