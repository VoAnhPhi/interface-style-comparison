import type { ResearchStyle } from "../../domain/research";
import { getStyleRoute } from "../../routing/routes";
import { STYLE_CARD_LABELS, STYLE_IMAGES, type StyleImage } from "./styleImagery";

/** One style card as the landing strip and the Explorer gallery show it. */
export type GalleryStyle = {
  id: string;
  name: string;
  /** Editorial label; not a research classification and never a rank. */
  label: string;
  image: StyleImage;
  href: string;
  /** "Design language" for a design-system language (ADR 0012); undefined for a base style. */
  kind?: string;
};

/**
 * Every catalog style in catalog order, as a style card. A style with no
 * local image is left out rather than shown as an empty tile.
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
          href: getStyleRoute(style.slug),
          ...(style.classifications.includes("design-language") ? { kind: "Design language" } : {}),
        }]
      : [];
  });
}
