import {
  CORE_EVALUATION_CRITERIA,
  PRODUCT_TYPES,
  serializeCompareQuery,
  type ResearchStyle,
} from "../../domain/research";
import { getCompareRoute, getStyleRoute } from "../../routing/routes";
import { STYLE_CARD_LABELS, STYLE_IMAGES, type StyleImage } from "../research/styleImagery";
import { LANDING_COMPARISON, STRIP_OBJECT_POSITIONS } from "./landingContent";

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

export type GalleryStyle = {
  id: string;
  name: string;
  /** Editorial label; not a research classification and never a rank. */
  label: string;
  image: StyleImage;
  objectPosition?: string;
  href: string;
};

/**
 * Every catalog style in catalog order, as the strip shows it. A style with
 * no local image is left out rather than shown as an empty tile.
 */
export function getGalleryStyles(styles: readonly ResearchStyle[]): GalleryStyle[] {
  return styles.flatMap((style) => {
    const image = STYLE_IMAGES[style.id];

    return image
      ? [{
          id: style.id,
          name: style.name,
          label: STYLE_CARD_LABELS[style.id] ?? "",
          image,
          objectPosition: STRIP_OBJECT_POSITIONS[style.id],
          href: getStyleRoute(style.slug),
        }]
      : [];
  });
}

/** The canonical Compare URL for the landing's comparison, built by the Compare domain. */
export const LANDING_COMPARE_HREF = getCompareRoute(serializeCompareQuery(LANDING_COMPARISON));
