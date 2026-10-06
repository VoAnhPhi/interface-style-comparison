import {
  CORE_EVALUATION_CRITERIA,
  PRODUCT_TYPES,
  serializeCompareQuery,
  type ResearchStyle,
} from "../../domain/research";
import { getCompareRoute } from "../../routing/routes";
import { LANDING_COMPARISON } from "./landingContent";

export type ResearchIndexEntry = {
  value: number;
  label: string;
};

/** Counts read from the catalog and vocabulary, so the index never drifts from the data. */
export function getResearchIndex(styles: readonly ResearchStyle[]): ResearchIndexEntry[] {
  return [
    { value: styles.length, label: "styles" },
    { value: CORE_EVALUATION_CRITERIA.length, label: "criteria" },
    { value: PRODUCT_TYPES.length, label: "product contexts" },
  ];
}

/** Catalog display name, so landing captions follow the normalized record. */
export function getStyleName(styles: readonly ResearchStyle[], id: string, fallback: string): string {
  return styles.find((style) => style.id === id)?.name ?? fallback;
}

/** The canonical Compare URL for the landing's comparison, built by the Compare domain. */
export const LANDING_COMPARE_HREF = getCompareRoute(serializeCompareQuery(LANDING_COMPARISON));
