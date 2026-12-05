import type { MouseEvent } from "react";
import {
  CORE_EVALUATION_CRITERIA,
  EXTENDED_EVALUATION_CRITERIA,
  normalizedResearchStyles,
  PRODUCT_TYPES,
  RELATIONSHIP_TYPE_LABELS,
  type Evaluation,
  type ProductFit,
  type ResearchStyle,
  type StyleRelationship,
} from "../../../domain/research";

/** A plain left click, the only kind a link handles in place; the others open a tab or a window. */
export function isPlainLeftClick(event: MouseEvent) {
  return event.button === 0 && !event.metaKey && !event.altKey && !event.ctrlKey && !event.shiftKey;
}

/** The ten criteria in page order: the six core criteria, then the four extended ones. */
export function getOrderedEvaluations(researchStyle: ResearchStyle): Evaluation[] {
  return [
    ...CORE_EVALUATION_CRITERIA.map((criterion) => researchStyle.evaluations[criterion]),
    ...EXTENDED_EVALUATION_CRITERIA.map((criterion) => researchStyle.extendedEvaluations[criterion]),
  ];
}

/** Contexts in the canonical order, so a context sits in the same row on every dossier. */
export function getOrderedFits(researchStyle: ResearchStyle): ProductFit[] {
  const order = new Map<string, number>(PRODUCT_TYPES.map((productType, index) => [productType, index]));

  return [...researchStyle.productFit].sort(
    (first, second) => (order.get(first.productType) ?? order.size) - (order.get(second.productType) ?? order.size),
  );
}

const researchStyleNames: ReadonlyMap<string, string> = new Map(
  normalizedResearchStyles.map(({ id, name }) => [id, name]),
);

export function getResearchStyleName(id: string) {
  return researchStyleNames.get(id) ?? id;
}

/** The relationships this style declares, each pointing at a style the dataset has. */
export function getOutgoingRelationships(researchStyle: ResearchStyle): StyleRelationship[] {
  return researchStyle.relationships.filter(
    ({ sourceStyleId, targetStyleId }) => sourceStyleId === researchStyle.id && researchStyleNames.has(targetStyleId),
  );
}

export function getRelationshipTitle(relationship: StyleRelationship) {
  return `${RELATIONSHIP_TYPE_LABELS[relationship.type]} ${getResearchStyleName(relationship.targetStyleId)}`;
}
