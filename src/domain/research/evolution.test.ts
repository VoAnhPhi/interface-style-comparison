import { describe, expect, it } from "vitest";

import { normalizedResearchStyles } from "./catalog";
import { evolutionDataset } from "./data/evolution";
import type { ReviewMetadata } from "./evidence";
import {
  EVOLUTION_SECTION_IDS,
  type EvolutionDataset,
  type EvolutionMovement,
  type EvolutionTransition,
  type EvolutionTransitionKind,
  collectStyleRelationships,
  getMovementsForStyle,
  getMovementsInTimelineOrder,
  getTransitionsForMovement,
  validateEvolutionDataset,
} from "./evolution";
import type { StyleRelationship } from "./relationships";
import type { ResearchStyle } from "./style";
import type { DomainValidationIssue } from "./validation";
import type { StyleRelationshipType } from "./vocabulary";

const catalogIds = new Set(normalizedResearchStyles.map(({ id }) => id));
const [firstSource, secondSource] = evolutionDataset.sources;
const [firstMovement, secondMovement] = evolutionDataset.movements;

const researchReview: ReviewMetadata = {
  contentStatus: "under-review",
  reviewStatus: "research-reviewed",
  reviewedBy: "test-reviewer",
  reviewedAt: "2026-10-04",
  version: "1.0.0",
};

const extraMovement: EvolutionMovement = {
  id: "test-movement",
  name: "Test movement",
  styleIds: ["flat-design"],
  period: { start: 2012, end: 2014, label: "2012-2014" },
  context: "Context written for the test.",
  characteristics: ["A characteristic"],
  limitations: ["A limitation"],
  impact: "Impact written for the test.",
  attribution: {
    claimType: "historical-interpretation",
    sourceIds: [firstSource.id],
    evidenceStrength: "interpretive",
    interpretationNote: "Interpretation written for the test.",
  },
};

const extraTransition: EvolutionTransition = {
  id: "test-transition",
  name: "Test transition",
  kind: "influence",
  fromMovementIds: [firstMovement.id],
  toMovementIds: [secondMovement.id],
  period: { start: 2012, end: 2014, label: "2012-2014" },
  drivers: ["A driver"],
  explanation: "Explanation written for the test.",
  attribution: {
    claimType: "historical-interpretation",
    sourceIds: [firstSource.id],
    evidenceStrength: "interpretive",
    interpretationNote: "Interpretation written for the test.",
  },
};

const MOVEMENT = `evolution.movements[${evolutionDataset.movements.length}]`;
const TRANSITION = `evolution.transitions[${evolutionDataset.transitions.length}]`;
const SOURCE = `evolution.sources[${evolutionDataset.sources.length}]`;

type Draft = {
  dataset: EvolutionDataset;
  movement: EvolutionMovement;
  transition: EvolutionTransition;
};

type DraftChange = (draft: Draft) => void;

/**
 * Validates a structured clone of the shipped dataset with one valid movement
 * and one valid transition appended, after `change` edits the copies. Every
 * shipped record shares one review object and structuredClone keeps that
 * sharing, so changes replace review objects instead of editing them.
 */
function validateDraft(change: DraftChange = () => {}): DomainValidationIssue[] {
  const dataset = structuredClone(evolutionDataset);
  const movement = structuredClone(extraMovement);
  const transition = structuredClone(extraTransition);

  dataset.movements = [...dataset.movements, movement];
  dataset.transitions = [...dataset.transitions, transition];
  change({ dataset, movement, transition });

  return validateEvolutionDataset(dataset, catalogIds);
}

function rejectsEachOnItsOwn(
  cases: ReadonlyArray<{
    rule: string;
    change: DraftChange;
    issue: Pick<DomainValidationIssue, "code" | "path">;
  }>,
) {
  for (const { rule, change, issue } of cases) {
    it(`rejects ${rule} on its own`, () => {
      expect(validateDraft(change)).toEqual([expect.objectContaining(issue)]);
    });
  }
}

describe("Spec 3 evolution dataset validation", () => {
  it("accepts the shipped dataset against the catalog style ids", () => {
    expect(validateEvolutionDataset(evolutionDataset, catalogIds)).toEqual([]);
  });

  it("accepts the appended test movement and transition as written", () => {
    expect(validateDraft()).toEqual([]);
  });

  describe("anchor and source ids", () => {
    rejectsEachOnItsOwn([
      {
        rule: "a movement id that repeats another movement",
        change: ({ movement }) => {
          movement.id = firstMovement.id;
        },
        issue: { code: "duplicate-id", path: `${MOVEMENT}.id` },
      },
      {
        rule: "a transition id that repeats a movement id",
        change: ({ transition }) => {
          transition.id = firstMovement.id;
        },
        issue: { code: "duplicate-id", path: `${TRANSITION}.id` },
      },
      {
        rule: "a movement id that takes a section anchor",
        change: ({ movement }) => {
          movement.id = EVOLUTION_SECTION_IDS.relationshipMap;
        },
        issue: { code: "duplicate-id", path: `${MOVEMENT}.id` },
      },
      {
        rule: "a movement id that is not kebab-case",
        change: ({ movement }) => {
          movement.id = "Test_Movement";
        },
        issue: { code: "invalid-value", path: `${MOVEMENT}.id` },
      },
      {
        rule: "a blank movement id",
        change: ({ movement }) => {
          movement.id = " ";
        },
        issue: { code: "missing-required-field", path: `${MOVEMENT}.id` },
      },
      {
        rule: "a source id that repeats another source",
        change: ({ dataset }) => {
          dataset.sources = [...dataset.sources, structuredClone(firstSource)];
        },
        issue: { code: "duplicate-id", path: `${SOURCE}.id` },
      },
    ]);
  });

  describe("required fields and references", () => {
    rejectsEachOnItsOwn([
      {
        rule: "a blank movement name",
        change: ({ movement }) => {
          movement.name = "  ";
        },
        issue: { code: "missing-required-field", path: `${MOVEMENT}.name` },
      },
      {
        rule: "a movement without characteristics",
        change: ({ movement }) => {
          movement.characteristics = [];
        },
        issue: { code: "missing-required-field", path: `${MOVEMENT}.characteristics` },
      },
      {
        rule: "a movement with a blank limitation",
        change: ({ movement }) => {
          movement.limitations = [""];
        },
        issue: { code: "missing-required-field", path: `${MOVEMENT}.limitations` },
      },
      {
        rule: "a style id outside the catalog",
        change: ({ movement }) => {
          movement.styleIds = ["unknown-style"];
        },
        issue: { code: "unknown-style", path: `${MOVEMENT}.styleIds[0]` },
      },
      {
        rule: "a style listed twice on one movement",
        change: ({ movement }) => {
          movement.styleIds = ["flat-design", "flat-design"];
        },
        issue: { code: "duplicate-id", path: `${MOVEMENT}.styleIds[1]` },
      },
      {
        rule: "an unsupported transition kind",
        change: ({ transition }) => {
          Object.assign(transition, { kind: "replacement" });
        },
        issue: { code: "invalid-value", path: `${TRANSITION}.kind` },
      },
      {
        rule: "a transition without drivers",
        change: ({ transition }) => {
          transition.drivers = [];
        },
        issue: { code: "missing-required-field", path: `${TRANSITION}.drivers` },
      },
      {
        rule: "a transition without an explanation",
        change: ({ transition }) => {
          transition.explanation = "";
        },
        issue: { code: "missing-required-field", path: `${TRANSITION}.explanation` },
      },
      {
        rule: "a transition that comes from no movement",
        change: ({ transition }) => {
          transition.fromMovementIds = [];
        },
        issue: { code: "missing-required-field", path: `${TRANSITION}.fromMovementIds` },
      },
      {
        rule: "a transition to an unknown movement",
        change: ({ transition }) => {
          transition.toMovementIds = ["unknown-movement"];
        },
        issue: { code: "invalid-reference", path: `${TRANSITION}.toMovementIds[0]` },
      },
      {
        rule: "a transition that leads from a movement to itself",
        change: ({ transition }) => {
          transition.toMovementIds = [...transition.fromMovementIds];
        },
        issue: { code: "self-reference", path: TRANSITION },
      },
    ]);
  });

  describe("periods", () => {
    rejectsEachOnItsOwn([
      {
        rule: "a period that starts before 1900",
        change: ({ movement }) => {
          movement.period.start = 1899;
        },
        issue: { code: "invalid-value", path: `${MOVEMENT}.period.start` },
      },
      {
        rule: "a period start that is not a whole year",
        change: ({ movement }) => {
          movement.period.start = 2012.5;
        },
        issue: { code: "invalid-value", path: `${MOVEMENT}.period.start` },
      },
      {
        rule: "a period that ends after 2100",
        change: ({ movement }) => {
          movement.period.end = 2101;
        },
        issue: { code: "invalid-value", path: `${MOVEMENT}.period.end` },
      },
      {
        rule: "a movement period that ends before it starts",
        change: ({ movement }) => {
          movement.period.end = 2011;
        },
        issue: { code: "invalid-value", path: `${MOVEMENT}.period` },
      },
      {
        rule: "a transition period that ends before it starts",
        change: ({ transition }) => {
          transition.period.end = 2011;
        },
        issue: { code: "invalid-value", path: `${TRANSITION}.period` },
      },
      {
        rule: "a period without a label",
        change: ({ movement }) => {
          movement.period.label = "";
        },
        issue: { code: "missing-required-field", path: `${MOVEMENT}.period.label` },
      },
      {
        rule: "an approximate flag that is not a boolean",
        change: ({ movement }) => {
          Object.assign(movement.period, { approximate: "yes" });
        },
        issue: { code: "invalid-value", path: `${MOVEMENT}.period.approximate` },
      },
      {
        rule: "a movement without a period",
        change: ({ movement }) => {
          Reflect.deleteProperty(movement, "period");
        },
        issue: { code: "missing-required-field", path: `${MOVEMENT}.period` },
      },
    ]);
  });

  describe("attribution and claim rules", () => {
    rejectsEachOnItsOwn([
      {
        rule: "a movement without an attribution",
        change: ({ movement }) => {
          Reflect.deleteProperty(movement, "attribution");
        },
        issue: { code: "missing-required-field", path: `${MOVEMENT}.attribution` },
      },
      {
        rule: "a citation of a source outside the dataset",
        change: ({ movement }) => {
          movement.attribution.sourceIds = ["missing-source"];
        },
        issue: { code: "invalid-reference", path: `${MOVEMENT}.attribution.sourceIds[0]` },
      },
      {
        rule: "an unsupported claim type",
        change: ({ movement }) => {
          Object.assign(movement.attribution, { claimType: "rumor" });
        },
        issue: { code: "invalid-value", path: `${MOVEMENT}.attribution.claimType` },
      },
      {
        rule: "an unsupported evidence strength",
        change: ({ movement }) => {
          Object.assign(movement.attribution, { evidenceStrength: "certain" });
        },
        issue: { code: "invalid-value", path: `${MOVEMENT}.attribution.evidenceStrength` },
      },
      {
        rule: "a documented fact without a source",
        change: ({ transition }) => {
          transition.attribution = {
            claimType: "documented-fact",
            sourceIds: [],
            evidenceStrength: "primary",
          };
        },
        issue: { code: "missing-required-field", path: `${TRANSITION}.attribution.sourceIds` },
      },
      {
        rule: "corroborated evidence with a single source",
        change: ({ movement }) => {
          movement.attribution.evidenceStrength = "corroborated";
          movement.attribution.sourceIds = [firstSource.id];
        },
        issue: { code: "invalid-value", path: `${MOVEMENT}.attribution.evidenceStrength` },
      },
      {
        rule: "an interpretation without an interpretation note",
        change: ({ movement }) => {
          movement.attribution.interpretationNote = " ";
        },
        issue: { code: "missing-required-field", path: `${MOVEMENT}.attribution.interpretationNote` },
      },
    ]);
  });

  describe("review metadata and sources", () => {
    rejectsEachOnItsOwn([
      {
        rule: "published content that was never reviewed",
        change: ({ dataset }) => {
          dataset.review = { ...researchReview, contentStatus: "published", reviewStatus: "not-reviewed" };
        },
        issue: { code: "invalid-status", path: "evolution.review" },
      },
      {
        rule: "an approval without a reviewer",
        change: ({ dataset }) => {
          dataset.review = { ...researchReview, reviewStatus: "approved", reviewedBy: undefined };
        },
        issue: { code: "invalid-status", path: "evolution.review" },
      },
      {
        rule: "a review date that is not a calendar date",
        change: ({ dataset }) => {
          dataset.review = { ...researchReview, reviewedAt: "2026-02-30" };
        },
        issue: { code: "invalid-date", path: "evolution.review.reviewedAt" },
      },
      {
        rule: "an unsupported content status",
        change: ({ dataset }) => {
          dataset.review = { ...researchReview, contentStatus: "live" as ReviewMetadata["contentStatus"] };
        },
        issue: { code: "invalid-status", path: "evolution.review.contentStatus" },
      },
      {
        rule: "a source review without a version",
        change: ({ dataset }) => {
          dataset.sources = [
            ...dataset.sources,
            { ...structuredClone(firstSource), id: "test-source", review: { ...researchReview, version: " " } },
          ];
        },
        issue: { code: "missing-required-field", path: `${SOURCE}.review.version` },
      },
      {
        rule: "a source URL that is not HTTP or HTTPS",
        change: ({ dataset }) => {
          dataset.sources = [
            ...dataset.sources,
            { ...structuredClone(firstSource), id: "test-source", url: "ftp://example.com/archive" },
          ];
        },
        issue: { code: "invalid-reference", path: `${SOURCE}.url` },
      },
    ]);
  });

  describe("accepted edge cases", () => {
    const variants: ReadonlyArray<{ rule: string; change: DraftChange }> = [
      {
        rule: "an ongoing period without an end",
        change: ({ movement }) => {
          movement.period = { start: 2012, label: "2012+" };
        },
      },
      {
        rule: "a period that starts and ends in the same year",
        change: ({ transition }) => {
          transition.period = { start: 2012, end: 2012, label: "2012" };
        },
      },
      {
        rule: "the earliest and latest supported years",
        change: ({ movement }) => {
          movement.period = { start: 1900, end: 2100, label: "1900-2100" };
        },
      },
      {
        rule: "a movement that no catalog style represents yet",
        change: ({ movement }) => {
          movement.styleIds = [];
        },
      },
      {
        rule: "a documented fact without an interpretation note",
        change: ({ movement }) => {
          movement.attribution = {
            claimType: "documented-fact",
            sourceIds: [firstSource.id],
            evidenceStrength: "primary",
          };
        },
      },
      {
        rule: "corroborated evidence with two sources",
        change: ({ movement }) => {
          movement.attribution.evidenceStrength = "corroborated";
          movement.attribution.sourceIds = [firstSource.id, secondSource.id];
        },
      },
    ];

    for (const { rule, change } of variants) {
      it(`accepts ${rule}`, () => {
        expect(validateDraft(change)).toEqual([]);
      });
    }
  });
});

function movement(
  id: string,
  period: { start: number; end?: number },
  styleIds: readonly string[] = [],
): EvolutionMovement {
  return { ...extraMovement, id, name: id, styleIds, period: { ...period, label: String(period.start) } };
}

function transition(
  id: string,
  kind: EvolutionTransitionKind,
  fromMovementIds: readonly string[],
  toMovementIds: readonly string[],
): EvolutionTransition {
  return { ...extraTransition, id, name: id, kind, fromMovementIds, toMovementIds };
}

function datasetOf(
  movements: readonly EvolutionMovement[],
  transitions: readonly EvolutionTransition[] = [],
): EvolutionDataset {
  return { sources: evolutionDataset.sources, movements, transitions };
}

describe("Spec 3 evolution timeline helpers", () => {
  it("orders movements by start year, then the one that ended first, and keeps dataset order for ties", () => {
    const dataset = datasetOf([
      movement("ongoing-2010", { start: 2010 }),
      movement("ended-2015", { start: 2010, end: 2015 }),
      movement("also-ongoing-2010", { start: 2010 }),
      movement("ended-2012", { start: 2010, end: 2012 }),
      movement("also-ended-2015", { start: 2010, end: 2015 }),
      movement("started-2000", { start: 2000 }),
    ]);
    const narrativeOrder = dataset.movements.map(({ id }) => id);

    expect(getMovementsInTimelineOrder(dataset).map(({ id }) => id)).toEqual([
      "started-2000",
      "ended-2012",
      "ended-2015",
      "also-ended-2015",
      "ongoing-2010",
      "also-ongoing-2010",
    ]);
    expect(dataset.movements.map(({ id }) => id)).toEqual(narrativeOrder);
  });

  it("lays out every shipped movement once, oldest first", () => {
    const timeline = getMovementsInTimelineOrder(evolutionDataset);
    const starts = timeline.map(({ period }) => period.start);

    expect(starts).toEqual([...starts].sort((a, b) => a - b));
    expect(timeline.map(({ id }) => id).sort()).toEqual(
      evolutionDataset.movements.map(({ id }) => id).sort(),
    );
  });

  it("finds the movements of a catalog style oldest first", () => {
    const dataset = datasetOf([
      movement("fluent", { start: 2017 }, ["material-fluent"]),
      movement("material", { start: 2014 }, ["material-fluent", "flat-design"]),
      movement("metro", { start: 2010, end: 2015 }, ["flat-design"]),
    ]);

    expect(getMovementsForStyle(dataset, "material-fluent").map(({ id }) => id)).toEqual([
      "material",
      "fluent",
    ]);
    expect(getMovementsForStyle(dataset, "flat-design").map(({ id }) => id)).toEqual([
      "metro",
      "material",
    ]);
    expect(getMovementsForStyle(dataset, "dark-futuristic")).toEqual([]);
  });

  it("maps Material and Fluent to one catalog style and leaves Dark Futuristic undated", () => {
    expect(getMovementsForStyle(evolutionDataset, "material-fluent").map(({ id }) => id)).toEqual([
      "material-design",
      "fluent-design-system",
    ]);
    expect(getMovementsForStyle(evolutionDataset, "dark-futuristic")).toEqual([]);
  });

  it("lists incoming and outgoing transitions, including each source of a convergence", () => {
    const dataset = datasetOf(
      ["flat", "minimal", "material", "saas", "brutalism"].map((id) => movement(id, { start: 2010 })),
      [
        transition("flat-to-material", "influence", ["flat"], ["material"]),
        transition("into-saas", "convergence", ["flat", "minimal", "material"], ["saas"]),
        transition("against-polish", "reaction", ["minimal", "saas"], ["brutalism"]),
      ],
    );
    const transitionIds = (movementId: string) => {
      const { incoming, outgoing } = getTransitionsForMovement(dataset, movementId);
      return { incoming: incoming.map(({ id }) => id), outgoing: outgoing.map(({ id }) => id) };
    };

    expect(transitionIds("flat")).toEqual({ incoming: [], outgoing: ["flat-to-material", "into-saas"] });
    expect(transitionIds("minimal")).toEqual({ incoming: [], outgoing: ["into-saas", "against-polish"] });
    expect(transitionIds("material")).toEqual({ incoming: ["flat-to-material"], outgoing: ["into-saas"] });
    expect(transitionIds("saas")).toEqual({ incoming: ["into-saas"], outgoing: ["against-polish"] });
    expect(transitionIds("brutalism")).toEqual({ incoming: ["against-polish"], outgoing: [] });
    expect(transitionIds("unknown")).toEqual({ incoming: [], outgoing: [] });
  });

  it("links every shipped transition to each movement on both of its sides", () => {
    expect(evolutionDataset.transitions.some(({ kind, fromMovementIds }) => (
      kind === "convergence" && fromMovementIds.length > 1
    ))).toBe(true);

    for (const shipped of evolutionDataset.transitions) {
      for (const movementId of shipped.fromMovementIds) {
        expect(getTransitionsForMovement(evolutionDataset, movementId).outgoing).toContain(shipped);
      }

      for (const movementId of shipped.toMovementIds) {
        expect(getTransitionsForMovement(evolutionDataset, movementId).incoming).toContain(shipped);
      }
    }
  });
});

describe("Spec 3 relationship map edges", () => {
  const [templateStyle] = normalizedResearchStyles;

  function styleWith(id: string, relationships: readonly StyleRelationship[]): ResearchStyle {
    return { ...templateStyle, id, slug: id, name: id, relationships };
  }

  function relation(
    id: string,
    sourceStyleId: string,
    type: StyleRelationshipType,
    targetStyleId: string,
  ): StyleRelationship {
    return {
      id,
      sourceStyleId,
      type,
      targetStyleId,
      explanation: `${sourceStyleId} ${type} ${targetStyleId}.`,
      claimType: "historical-interpretation",
      sourceIds: [],
      evidenceStrength: "interpretive",
      interpretationNote: "Relationship written for the test.",
    };
  }

  it("keeps each relationship's stored direction and the record that stores it", () => {
    const reaction = relation("flat-reacted", "flat", "reacted-against", "skeuo");
    const inverse = relation("skeuo-related", "skeuo", "related-to", "flat");
    const storedByTarget = relation("flat-influenced-material", "flat", "influenced", "material");

    expect(collectStyleRelationships([
      styleWith("flat", [reaction]),
      styleWith("skeuo", [inverse]),
      styleWith("material", [storedByTarget]),
    ])).toEqual([
      { ...reaction, key: "flat:flat-reacted", recordStyleId: "flat" },
      { ...inverse, key: "skeuo:skeuo-related", recordStyleId: "skeuo" },
      { ...storedByTarget, key: "material:flat-influenced-material", recordStyleId: "material" },
    ]);
  });

  it("keeps the first copy of a repeated source, type, and target, and every other type or direction", () => {
    const edges = collectStyleRelationships([
      styleWith("a", [
        relation("a-shares-b", "a", "shares-principles-with", "b"),
        relation("a-shares-b-again", "a", "shares-principles-with", "b"),
        relation("a-combined-b", "a", "often-combined-with", "b"),
      ]),
      styleWith("b", [
        relation("b-copy-of-a", "a", "shares-principles-with", "b"),
        relation("b-shares-a", "b", "shares-principles-with", "a"),
      ]),
    ]);

    expect(edges.map(({ key }) => key)).toEqual(["a:a-shares-b", "a:a-combined-b", "b:b-shares-a"]);
  });

  it("skips relationships that leave the given styles or point at their own style", () => {
    expect(collectStyleRelationships([
      styleWith("a", [
        relation("a-to-outside", "a", "influenced", "outside"),
        relation("outside-to-a", "outside", "influenced", "a"),
        relation("a-to-a", "a", "related-to", "a"),
      ]),
    ])).toEqual([]);
  });

  it("collects each catalog relationship once with a unique key", () => {
    const edges = collectStyleRelationships(normalizedResearchStyles);
    const triple = ({ sourceStyleId, type, targetStyleId }: StyleRelationship) => (
      `${sourceStyleId}|${type}|${targetStyleId}`
    );
    const storedTriples = new Set(
      normalizedResearchStyles.flatMap(({ relationships }) => relationships.map(triple)),
    );

    expect(edges.length).toBeGreaterThan(0);
    expect(edges).toHaveLength(storedTriples.size);
    expect(new Set(edges.map(triple)).size).toBe(edges.length);
    expect(new Set(edges.map(({ key }) => key)).size).toBe(edges.length);

    for (const edge of edges) {
      expect(catalogIds.has(edge.sourceStyleId)).toBe(true);
      expect(catalogIds.has(edge.targetStyleId)).toBe(true);
      expect(edge.sourceStyleId).not.toBe(edge.targetStyleId);
    }
  });
});
