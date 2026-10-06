import type { ProductType, StyleId } from "../../domain/research";
import { STYLE_IMAGES, type StyleImage } from "../research/styleImagery";

export type HeroImage = StyleImage & { styleId: StyleId };

/**
 * The hero exhibit. Claymorphism leaves an empty light area on the left for
 * the headline, is a generated asset with clear provenance, and its soft
 * gradients upscale cleanly. The caption names it so it reads as an example,
 * not a recommendation.
 */
export const HERO_IMAGE: HeroImage = { ...STYLE_IMAGES.claymorphism, styleId: "claymorphism" };

/** The "Compare styles" link opens a populated comparison in one concrete product context. */
export const LANDING_COMPARISON: { styles: readonly StyleId[]; context: ProductType } = {
  styles: ["modern-saas", "glassmorphism"],
  context: "marketing-landing",
};

/** Per-style crops for the strip cards, where the default centred crop cuts the subject. */
export const STRIP_OBJECT_POSITIONS: Readonly<Partial<Record<StyleId, string>>> = {
  "editorial-portfolio": "50% 30%",
  // The layout reference reads from its title at the left; a centred crop cuts the title and the first column.
  "flat-design": "0% 50%",
};
