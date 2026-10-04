import {
  getMovementsForStyle,
  type EvolutionDataset,
  type ResearchStyle,
  type StyleEra,
  type StyleRelationshipEdge,
} from "../../domain/research";

const ERA_START_YEARS: Record<Exclude<StyleEra, "revival">, number> = {
  "2000s": 2000,
  "2010s": 2010,
  "2020s": 2020,
};

export type MapNode = {
  style: ResearchStyle;
  /** First year on the evolution timeline, or null when nothing dates it. */
  year: number | null;
  /** Whether the year comes from a movement period or the style's era facet. */
  yearSource: "movement" | "era" | "none";
};

function getAnchorYear(
  style: ResearchStyle,
  dataset: EvolutionDataset,
): Pick<MapNode, "year" | "yearSource"> {
  const [firstMovement] = getMovementsForStyle(dataset, style.id);

  if (firstMovement) {
    return { year: firstMovement.period.start, yearSource: "movement" };
  }

  const eraYears = style.eras
    .filter((era): era is Exclude<StyleEra, "revival"> => era !== "revival")
    .map((era) => ERA_START_YEARS[era]);

  return eraYears.length > 0
    ? { year: Math.min(...eraYears), yearSource: "era" }
    : { year: null, yearSource: "none" };
}

/** Catalog styles in chronological order; undated styles go last, catalog order breaks ties. */
export function getMapNodes(
  styles: readonly ResearchStyle[],
  dataset: EvolutionDataset,
): MapNode[] {
  return styles
    .map((style, index) => ({ ...getAnchorYear(style, dataset), index, style }))
    .sort((a, b) => {
      if (a.year !== b.year) {
        if (a.year === null) {
          return 1;
        }

        if (b.year === null) {
          return -1;
        }

        return a.year - b.year;
      }

      return a.index - b.index;
    })
    .map(({ style, year, yearSource }) => ({ style, year, yearSource }));
}

export type MapGeometry = {
  width: number;
  height: number;
  /** Horizontal center of every node dot. */
  nodeX: number;
  /** Vertical center of each node dot, keyed by style id. */
  centers: ReadonlyMap<string, number>;
};

export function isSameGeometry(a: MapGeometry | null, b: MapGeometry): boolean {
  if (!a || a.width !== b.width || a.height !== b.height || a.nodeX !== b.nodeX) {
    return false;
  }

  if (a.centers.size !== b.centers.size) {
    return false;
  }

  for (const [id, y] of b.centers) {
    if (a.centers.get(id) !== y) {
      return false;
    }
  }

  return true;
}

const NODE_RADIUS = 7;
const MIN_BULGE = 26;
const PAIR_OFFSET = 9;
/** A cubic arc with equal control points reaches 3/4 of its control offset. */
const BULGE_REACH = 0.75;

/**
 * Builds one right-hand arc per edge, from the source node to the target
 * node. Longer jumps bulge further; repeated pairs are offset so they never
 * overlap exactly.
 */
export function layoutArcs(
  edges: readonly StyleRelationshipEdge[],
  geometry: MapGeometry,
): Map<string, string> {
  const paths = new Map<string, string>();
  const ys = [...geometry.centers.values()];

  if (ys.length < 2) {
    return paths;
  }

  const maxSpan = Math.max(...ys) - Math.min(...ys);
  const startX = geometry.nodeX + NODE_RADIUS + 2;
  const reachable = Math.max(MIN_BULGE, (geometry.width - startX - 10) / BULGE_REACH);
  const pairCounts = new Map<string, number>();

  for (const edge of edges) {
    const fromY = geometry.centers.get(edge.sourceStyleId);
    const toY = geometry.centers.get(edge.targetStyleId);

    if (fromY === undefined || toY === undefined) {
      continue;
    }

    const pairKey = [edge.sourceStyleId, edge.targetStyleId].sort().join("|");
    const pairIndex = pairCounts.get(pairKey) ?? 0;
    pairCounts.set(pairKey, pairIndex + 1);

    const ratio = maxSpan > 0 ? Math.abs(toY - fromY) / maxSpan : 0;
    const bulge = Math.min(
      reachable,
      MIN_BULGE + ratio * (reachable - MIN_BULGE - PAIR_OFFSET * 2) + pairIndex * PAIR_OFFSET,
    );
    const controlX = Math.round((startX + bulge) * 10) / 10;

    paths.set(
      edge.key,
      `M ${startX} ${fromY} C ${controlX} ${fromY}, ${controlX} ${toY}, ${startX} ${toY}`,
    );
  }

  return paths;
}
