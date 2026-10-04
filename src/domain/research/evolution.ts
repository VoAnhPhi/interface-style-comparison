import {
  type ResearchAttribution,
  type ResearchSource,
  type ReviewMetadata,
  validateResearchAttribution,
  validateResearchSources,
  validateReviewMetadata,
} from "./evidence";
import type { StyleId, StyleRelationship } from "./relationships";
import type { ResearchStyle } from "./style";
import {
  type DomainValidationIssue,
  isNonEmptyString,
  isRecord,
  isStringArray,
} from "./validation";

/**
 * The canonical Evolution dataset (S3-EVO-001). Movements and transitions live
 * here once, with their own sources; dossiers and the landing teaser read
 * from this module instead of duplicating history per style record.
 */
export const EVOLUTION_TRANSITION_KINDS = [
  "reaction",
  "influence",
  "revival",
  "parallel",
  "convergence",
] as const;

export type EvolutionTransitionKind =
  (typeof EVOLUTION_TRANSITION_KINDS)[number];

/**
 * Stable `/evolution` section anchors. Movement and transition ids share the
 * same anchor namespace, so the validator rejects ids that collide with these.
 */
export const EVOLUTION_SECTION_IDS = {
  timeline: "timeline",
  transitions: "transitions",
  relationshipMap: "relationship-map",
  taxonomy: "taxonomy",
  sources: "sources",
} as const;

export type EvolutionSectionId =
  (typeof EVOLUTION_SECTION_IDS)[keyof typeof EVOLUTION_SECTION_IDS];

export type EvolutionPeriod = {
  /** First year the movement is visible in the cited sources. */
  start: number;
  /** Omitted while the movement is still active. */
  end?: number;
  /** Display label such as "2007-2013" or "2025+". */
  label: string;
  /**
   * True when no cited source dates the boundary and the period follows the
   * project's era metadata instead. Approximate periods must say so in their
   * attribution note.
   */
  approximate?: boolean;
};

export type EvolutionMovement = {
  /** Stable kebab-case anchor id used by `/evolution#<id>`. */
  id: string;
  name: string;
  /** Catalog style ids this movement is represented by; may be empty. */
  styleIds: readonly StyleId[];
  period: EvolutionPeriod;
  context: string;
  characteristics: readonly string[];
  limitations: readonly string[];
  impact: string;
  attribution: ResearchAttribution;
};

export type EvolutionTransition = {
  /** Stable kebab-case anchor id used by `/evolution#<id>`. */
  id: string;
  name: string;
  kind: EvolutionTransitionKind;
  fromMovementIds: readonly string[];
  toMovementIds: readonly string[];
  period: EvolutionPeriod;
  drivers: readonly string[];
  explanation: string;
  attribution: ResearchAttribution;
};

export type EvolutionDataset = {
  sources: readonly ResearchSource[];
  movements: readonly EvolutionMovement[];
  transitions: readonly EvolutionTransition[];
  /** Review state of the dataset as a whole. */
  review?: ReviewMetadata;
};

const ANCHOR_ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const EARLIEST_YEAR = 1900;
const LATEST_YEAR = 2100;
const SECTION_ANCHOR_IDS = new Set<string>(
  Object.values(EVOLUTION_SECTION_IDS),
);

export function isEvolutionTransitionKind(
  value: unknown,
): value is EvolutionTransitionKind {
  return typeof value === "string"
    && (EVOLUTION_TRANSITION_KINDS as readonly string[]).includes(value);
}

function isYear(value: unknown): value is number {
  return typeof value === "number"
    && Number.isInteger(value)
    && value >= EARLIEST_YEAR
    && value <= LATEST_YEAR;
}

function validateAnchorId(
  value: unknown,
  seenAnchorIds: Set<string>,
  path: string,
): DomainValidationIssue[] {
  if (!isNonEmptyString(value)) {
    return [{
      code: "missing-required-field",
      path,
      message: "An evolution anchor id is required.",
    }];
  }

  if (!ANCHOR_ID_PATTERN.test(value)) {
    return [{
      code: "invalid-value",
      path,
      message: `Evolution ids must be lowercase kebab-case: ${value}.`,
    }];
  }

  if (SECTION_ANCHOR_IDS.has(value) || seenAnchorIds.has(value)) {
    return [{
      code: "duplicate-id",
      path,
      message: `Duplicate /evolution anchor id: ${value}.`,
    }];
  }

  seenAnchorIds.add(value);
  return [];
}

function validatePeriod(value: unknown, path: string): DomainValidationIssue[] {
  if (!isRecord(value)) {
    return [{
      code: "missing-required-field",
      path,
      message: "An evolution period is required.",
    }];
  }

  const issues: DomainValidationIssue[] = [];

  if (!isYear(value.start)) {
    issues.push({
      code: "invalid-value",
      path: `${path}.start`,
      message: `Period start must be a whole year between ${EARLIEST_YEAR} and ${LATEST_YEAR}.`,
    });
  }

  if (value.end !== undefined) {
    if (!isYear(value.end)) {
      issues.push({
        code: "invalid-value",
        path: `${path}.end`,
        message: `Period end must be a whole year between ${EARLIEST_YEAR} and ${LATEST_YEAR}.`,
      });
    } else if (isYear(value.start) && value.end < value.start) {
      issues.push({
        code: "invalid-value",
        path,
        message: "Period start must not be later than its end.",
      });
    }
  }

  if (!isNonEmptyString(value.label)) {
    issues.push({
      code: "missing-required-field",
      path: `${path}.label`,
      message: "Period label is required.",
    });
  }

  if (value.approximate !== undefined && typeof value.approximate !== "boolean") {
    issues.push({
      code: "invalid-value",
      path: `${path}.approximate`,
      message: "approximate must be a boolean when present.",
    });
  }

  return issues;
}

function validateRequiredText(
  record: Record<string, unknown>,
  fields: readonly string[],
  path: string,
): DomainValidationIssue[] {
  return fields
    .filter((field) => !isNonEmptyString(record[field]))
    .map((field): DomainValidationIssue => ({
      code: "missing-required-field",
      path: `${path}.${field}`,
      message: `${field} is required.`,
    }));
}

function validateRequiredTextList(
  record: Record<string, unknown>,
  fields: readonly string[],
  path: string,
): DomainValidationIssue[] {
  return fields
    .filter((field) => {
      const value = record[field];
      return !isStringArray(value) || value.length === 0;
    })
    .map((field): DomainValidationIssue => ({
      code: "missing-required-field",
      path: `${path}.${field}`,
      message: `${field} requires at least one non-empty entry.`,
    }));
}

function validateAttribution(
  value: unknown,
  knownSourceIds: ReadonlySet<string>,
  path: string,
): DomainValidationIssue[] {
  if (!isRecord(value)) {
    return [{
      code: "missing-required-field",
      path,
      message: "Evolution claims require an attribution.",
    }];
  }

  return validateResearchAttribution(value, knownSourceIds, path);
}

function validateMovementStyleIds(
  value: unknown,
  knownStyleIds: ReadonlySet<string>,
  path: string,
): DomainValidationIssue[] {
  if (!Array.isArray(value)) {
    return [{
      code: "invalid-value",
      path,
      message: "styleIds must be an array of catalog style ids.",
    }];
  }

  const issues: DomainValidationIssue[] = [];
  const seen = new Set<string>();

  value.forEach((styleId: unknown, index) => {
    const stylePath = `${path}[${index}]`;

    if (!isNonEmptyString(styleId) || !knownStyleIds.has(styleId)) {
      issues.push({
        code: "unknown-style",
        path: stylePath,
        message: `Unknown style: ${String(styleId)}.`,
      });
      return;
    }

    if (seen.has(styleId)) {
      issues.push({
        code: "duplicate-id",
        path: stylePath,
        message: `Duplicate style reference: ${styleId}.`,
      });
    }
    seen.add(styleId);
  });

  return issues;
}

function validateMovementReferences(
  value: unknown,
  knownMovementIds: ReadonlySet<string>,
  path: string,
): DomainValidationIssue[] {
  if (!isStringArray(value) || value.length === 0) {
    return [{
      code: "missing-required-field",
      path,
      message: "A transition requires at least one movement id on each side.",
    }];
  }

  return value.flatMap((movementId, index): DomainValidationIssue[] => (
    knownMovementIds.has(movementId)
      ? []
      : [{
          code: "invalid-reference",
          path: `${path}[${index}]`,
          message: `Unknown evolution movement: ${movementId}.`,
        }]
  ));
}

/**
 * Validates the canonical Evolution dataset: sources, unique kebab-case anchor
 * ids, catalog style references, movement references, periods, required
 * narrative fields, and claim attribution against the dataset's own sources.
 */
export function validateEvolutionDataset(
  dataset: EvolutionDataset,
  knownStyleIds: ReadonlySet<string>,
  path = "evolution",
): DomainValidationIssue[] {
  const issues: DomainValidationIssue[] = [
    ...validateResearchSources(dataset.sources, `${path}.sources`),
  ];

  if (dataset.review !== undefined) {
    issues.push(...validateReviewMetadata(dataset.review, `${path}.review`));
  }

  const sourceIds = new Set(dataset.sources.map(({ id }) => id));
  const anchorIds = new Set<string>();
  const movementIds = new Set<string>();

  dataset.movements.forEach((value: unknown, index) => {
    const movementPath = `${path}.movements[${index}]`;

    if (!isRecord(value)) {
      issues.push({
        code: "invalid-value",
        path: movementPath,
        message: "Evolution movement must be an object.",
      });
      return;
    }

    issues.push(...validateAnchorId(value.id, anchorIds, `${movementPath}.id`));

    if (isNonEmptyString(value.id)) {
      movementIds.add(value.id);
    }

    issues.push(
      ...validateRequiredText(value, ["name", "context", "impact"], movementPath),
      ...validateRequiredTextList(
        value,
        ["characteristics", "limitations"],
        movementPath,
      ),
      ...validateMovementStyleIds(
        value.styleIds,
        knownStyleIds,
        `${movementPath}.styleIds`,
      ),
      ...validatePeriod(value.period, `${movementPath}.period`),
      ...validateAttribution(
        value.attribution,
        sourceIds,
        `${movementPath}.attribution`,
      ),
    );
  });

  dataset.transitions.forEach((value: unknown, index) => {
    const transitionPath = `${path}.transitions[${index}]`;

    if (!isRecord(value)) {
      issues.push({
        code: "invalid-value",
        path: transitionPath,
        message: "Evolution transition must be an object.",
      });
      return;
    }

    issues.push(
      ...validateAnchorId(value.id, anchorIds, `${transitionPath}.id`),
      ...validateRequiredText(value, ["name", "explanation"], transitionPath),
      ...validateRequiredTextList(value, ["drivers"], transitionPath),
    );

    if (!isEvolutionTransitionKind(value.kind)) {
      issues.push({
        code: "invalid-value",
        path: `${transitionPath}.kind`,
        message: "Unsupported evolution transition kind.",
      });
    }

    issues.push(
      ...validateMovementReferences(
        value.fromMovementIds,
        movementIds,
        `${transitionPath}.fromMovementIds`,
      ),
      ...validateMovementReferences(
        value.toMovementIds,
        movementIds,
        `${transitionPath}.toMovementIds`,
      ),
    );

    if (isStringArray(value.fromMovementIds) && isStringArray(value.toMovementIds)) {
      const fromIds = new Set(value.fromMovementIds);
      const circularId = value.toMovementIds.find((id) => fromIds.has(id));

      if (circularId) {
        issues.push({
          code: "self-reference",
          path: transitionPath,
          message: `A transition cannot lead from a movement to itself: ${circularId}.`,
        });
      }
    }

    issues.push(
      ...validatePeriod(value.period, `${transitionPath}.period`),
      ...validateAttribution(
        value.attribution,
        sourceIds,
        `${transitionPath}.attribution`,
      ),
    );
  });

  return issues;
}

/** Movements that represent a catalog style, oldest first. */
export function getMovementsForStyle(
  dataset: EvolutionDataset,
  styleId: StyleId,
): EvolutionMovement[] {
  return dataset.movements
    .filter((movement) => movement.styleIds.includes(styleId))
    .sort((a, b) => a.period.start - b.period.start);
}

function compareOptionalEnd(a?: number, b?: number): number {
  if (a === b) {
    return 0;
  }

  if (a === undefined) {
    return 1;
  }

  if (b === undefined) {
    return -1;
  }

  return a - b;
}

/**
 * Timeline order: earliest start first, then the movement that ended first;
 * ties keep the dataset's own narrative order.
 */
export function getMovementsInTimelineOrder(
  dataset: EvolutionDataset,
): EvolutionMovement[] {
  return [...dataset.movements].sort((a, b) => (
    a.period.start - b.period.start
    || compareOptionalEnd(a.period.end, b.period.end)
  ));
}

export type MovementTransitions = {
  /** Transitions that lead into the movement. */
  incoming: EvolutionTransition[];
  /** Transitions that lead out of the movement. */
  outgoing: EvolutionTransition[];
};

export function getTransitionsForMovement(
  dataset: EvolutionDataset,
  movementId: string,
): MovementTransitions {
  return {
    incoming: dataset.transitions.filter(({ toMovementIds }) => (
      toMovementIds.includes(movementId)
    )),
    outgoing: dataset.transitions.filter(({ fromMovementIds }) => (
      fromMovementIds.includes(movementId)
    )),
  };
}

export type StyleRelationshipEdge = StyleRelationship & {
  /** Unique across the catalog: `<record style id>:<relationship id>`. */
  key: string;
  /** The style record that stores the relationship and owns its sources. */
  recordStyleId: StyleId;
};

/**
 * Aggregates every relationship stored on the style records for the
 * relationship map. Directions are kept exactly as stored; edges that point
 * outside the given styles, point at themselves, or repeat an identical
 * source-type-target triple are skipped.
 */
export function collectStyleRelationships(
  styles: readonly ResearchStyle[],
): StyleRelationshipEdge[] {
  const styleIds = new Set(styles.map(({ id }) => id));
  const seenTriples = new Set<string>();
  const edges: StyleRelationshipEdge[] = [];

  for (const style of styles) {
    for (const relationship of style.relationships) {
      const { sourceStyleId, targetStyleId, type } = relationship;

      if (
        !styleIds.has(sourceStyleId)
        || !styleIds.has(targetStyleId)
        || sourceStyleId === targetStyleId
      ) {
        continue;
      }

      const triple = `${sourceStyleId}|${type}|${targetStyleId}`;

      if (seenTriples.has(triple)) {
        continue;
      }

      seenTriples.add(triple);
      edges.push({
        ...relationship,
        key: `${style.id}:${relationship.id}`,
        recordStyleId: style.id,
      });
    }
  }

  return edges;
}
