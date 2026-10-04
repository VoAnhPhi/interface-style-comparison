import { describe, expect, it } from "vitest";

import {
  evolutionDataset,
  normalizedResearchStyles,
  type EvolutionDataset,
  type EvolutionMovement,
  type ResearchStyle,
  type StyleEra,
  type StyleRelationshipEdge,
  type StyleRelationshipType,
} from "../../domain/research";
import { getMapNodes, layoutArcs, type MapGeometry, type MapNode } from "./relationshipMapLayout";

const [templateStyle] = normalizedResearchStyles;
const [templateMovement] = evolutionDataset.movements;

function style(id: string, eras: readonly StyleEra[]): ResearchStyle {
  return { ...templateStyle, id, slug: id, name: id, eras, relationships: [] };
}

function movement(id: string, start: number, styleIds: readonly string[]): EvolutionMovement {
  return { ...templateMovement, id, styleIds, period: { start, label: `${start}+` } };
}

function datasetOf(movements: readonly EvolutionMovement[]): EvolutionDataset {
  return { sources: [], movements, transitions: [] };
}

function placements(nodes: readonly MapNode[]) {
  return nodes.map(({ style: { id }, year, yearSource }) => ({ id, year, yearSource }));
}

describe("relationship map nodes", () => {
  it("dates a style by its earliest movement before its era facet", () => {
    const nodes = getMapNodes(
      [style("glass", ["2000s"]), style("flat", ["2010s"])],
      datasetOf([
        movement("glass-revival", 2020, ["glass"]),
        movement("glass-material", 2017, ["glass"]),
      ]),
    );

    expect(placements(nodes)).toEqual([
      { id: "flat", year: 2010, yearSource: "era" },
      { id: "glass", year: 2017, yearSource: "movement" },
    ]);
  });

  it("falls back to the earliest era facet and ignores revival", () => {
    const nodes = getMapNodes([style("soft-ui", ["revival", "2020s", "2010s"])], datasetOf([]));

    expect(placements(nodes)).toEqual([{ id: "soft-ui", year: 2010, yearSource: "era" }]);
  });

  it("puts undated styles last and keeps catalog order between equal years", () => {
    const nodes = getMapNodes(
      [
        style("undated-first", ["revival"]),
        style("saas", ["2010s"]),
        style("undated-second", ["revival"]),
        style("minimal", ["2010s"]),
        style("skeuomorphism", ["2000s"]),
      ],
      datasetOf([]),
    );

    expect(placements(nodes)).toEqual([
      { id: "skeuomorphism", year: 2000, yearSource: "era" },
      { id: "saas", year: 2010, yearSource: "era" },
      { id: "minimal", year: 2010, yearSource: "era" },
      { id: "undated-first", year: null, yearSource: "none" },
      { id: "undated-second", year: null, yearSource: "none" },
    ]);
  });

  it("places every catalog style once in chronological order", () => {
    const nodes = getMapNodes(normalizedResearchStyles, evolutionDataset);
    const years = nodes.map(({ year }) => year ?? Number.POSITIVE_INFINITY);

    expect(nodes.map(({ style: { id } }) => id).sort()).toEqual(
      normalizedResearchStyles.map(({ id }) => id).sort(),
    );
    expect(years).toEqual([...years].sort((a, b) => a - b));
    expect(placements(nodes)).toContainEqual({ id: "material-fluent", year: 2014, yearSource: "movement" });
  });
});

const ROW_HEIGHT = 50;
const MAP_PADDING = 14;

function geometryFor(ids: readonly string[], width: number, nodeX: number): MapGeometry {
  return {
    width,
    height: MAP_PADDING * 2 + ids.length * ROW_HEIGHT,
    nodeX,
    centers: new Map(ids.map((id, index) => [id, MAP_PADDING + ROW_HEIGHT / 2 + index * ROW_HEIGHT])),
  };
}

function edge(sourceStyleId: string, type: StyleRelationshipType, targetStyleId: string): StyleRelationshipEdge {
  const id = `${sourceStyleId}-${type}-${targetStyleId}`;

  return {
    id,
    sourceStyleId,
    type,
    targetStyleId,
    explanation: "Relationship written for the test.",
    claimType: "historical-interpretation",
    sourceIds: [],
    evidenceStrength: "interpretive",
    interpretationNote: "Relationship written for the test.",
    key: `${sourceStyleId}:${id}`,
    recordStyleId: sourceStyleId,
  };
}

type Point = { x: number; y: number };

/** Reads an arc path `M x0 y0 C x1 y1, x2 y2, x3 y3` into its four Bezier points. */
function parseArc(path: string | undefined): [Point, Point, Point, Point] {
  const values = (path?.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
  expect(values).toHaveLength(8);
  const [x0, y0, x1, y1, x2, y2, x3, y3] = values;

  return [{ x: x0, y: y0 }, { x: x1, y: y1 }, { x: x2, y: y2 }, { x: x3, y: y3 }];
}

/** Horizontal extent of the drawn cubic curve, sampled along its whole length. */
function horizontalExtent(path: string | undefined) {
  const [start, control1, control2, end] = parseArc(path);
  const xs = Array.from({ length: 201 }, (_, step) => {
    const t = step / 200;
    const u = 1 - t;

    return u ** 3 * start.x + 3 * u ** 2 * t * control1.x + 3 * u * t ** 2 * control2.x + t ** 3 * end.x;
  });

  return { min: Math.min(...xs), max: Math.max(...xs) };
}

describe("relationship map arcs", () => {
  it("draws each arc from its source dot to its target dot and bulges to the right", () => {
    const geometry = geometryFor(["skeuomorphism", "flat-design", "material-fluent", "glassmorphism"], 560, 226);
    const reaction = edge("flat-design", "reacted-against", "skeuomorphism");
    const influence = edge("material-fluent", "influenced", "glassmorphism");
    const unmeasured = edge("flat-design", "influenced", "not-on-the-map");
    const arcs = layoutArcs([reaction, influence, unmeasured], geometry);

    expect([...arcs.keys()]).toEqual([reaction.key, influence.key]);

    for (const drawn of [reaction, influence]) {
      const [start, control1, control2, end] = parseArc(arcs.get(drawn.key));

      expect(start.y).toBe(geometry.centers.get(drawn.sourceStyleId));
      expect(end.y).toBe(geometry.centers.get(drawn.targetStyleId));
      expect(start.x).toBeGreaterThan(geometry.nodeX);
      expect(end.x).toBe(start.x);
      expect(Math.min(control1.x, control2.x)).toBeGreaterThan(start.x);
    }
  });

  // Map widths and dot columns measured from the phone and desktop row grids.
  it.each([
    { width: 320, nodeX: 168 },
    { width: 560, nodeX: 226 },
    { width: 1000, nodeX: 292 },
  ])("keeps every arc inside a $width px wide map", ({ width, nodeX }) => {
    const ids = normalizedResearchStyles.map(({ id }) => id);
    const first = ids[0];
    const last = ids[ids.length - 1];
    const crowdedPairTypes: readonly StyleRelationshipType[] = [
      "influenced-by",
      "reacted-against",
      "related-to",
      "shares-principles-with",
      "often-combined-with",
      "revives",
    ];
    // Many arcs between the two farthest dots push the pair offset past the widest bulge.
    const edges = [
      ...ids.slice(1).map((id) => edge(first, "influenced", id)),
      ...crowdedPairTypes.map((type, index) => (
        index % 2 === 0 ? edge(last, type, first) : edge(first, type, last)
      )),
    ];
    const arcs = layoutArcs(edges, geometryFor(ids, width, nodeX));

    expect(arcs.size).toBe(edges.length);

    for (const [key, path] of arcs) {
      const { min, max } = horizontalExtent(path);

      expect(min, key).toBeGreaterThanOrEqual(0);
      expect(max, key).toBeLessThanOrEqual(width);
    }
  });

  it("offsets repeated arcs between the same two styles so none coincide", () => {
    const geometry = geometryFor(["flat-design", "minimal-clean", "modern-saas"], 560, 226);
    const edges = [
      edge("flat-design", "shares-principles-with", "modern-saas"),
      edge("modern-saas", "shares-principles-with", "flat-design"),
      edge("flat-design", "often-combined-with", "modern-saas"),
    ];
    const arcs = layoutArcs(edges, geometry);
    const bulges = edges.map(({ key }) => parseArc(arcs.get(key))[1].x);

    expect(new Set(bulges).size).toBe(edges.length);
  });
});
