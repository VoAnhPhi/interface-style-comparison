import type { ProductType, StyleId } from "../../domain/research";
import { image, type StyleImage } from "../research/styleImagery";

export type HeroImage = StyleImage & { styleId: StyleId };

/**
 * The hero exhibit. Claymorphism leaves an empty light area on the left for
 * the headline, is a generated asset with clear provenance, and its soft
 * gradients upscale cleanly. The caption names it so it reads as an example,
 * not a recommendation.
 */
export const HERO_IMAGE: HeroImage = {
  ...image("/style-assets/clay/clay-soft-3d-object-bloom.webp", 1536, 1024),
  styleId: "claymorphism",
};

/** The "Compare styles" link opens a populated comparison in one concrete product context. */
export const LANDING_COMPARISON: { styles: readonly StyleId[]; context: ProductType } = {
  styles: ["modern-saas", "glassmorphism"],
  context: "marketing-landing",
};
