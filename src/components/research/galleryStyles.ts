import type { ResearchStyle } from "../../domain/research";
import { getStyleRoute } from "../../routing/routes";
import { STYLE_CARD_LABELS, STYLE_CARD_OBJECT_POSITIONS, STYLE_IMAGES, type StyleImage } from "./styleImagery";

/** One style card as the landing strip and the Explorer gallery show it. */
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
          objectPosition: STYLE_CARD_OBJECT_POSITIONS[style.id],
          href: getStyleRoute(style.slug),
        }]
      : [];
  });
}
