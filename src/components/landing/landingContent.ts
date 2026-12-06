import type { ProductType, StyleId } from "../../domain/research";

/**
 * The comparison the landing shows split in one frame, and the populated
 * Compare view its link opens, in one concrete product context.
 */
export const LANDING_COMPARISON: { styles: readonly [StyleId, StyleId]; context: ProductType } = {
  styles: ["modern-saas", "glassmorphism"],
  context: "marketing-landing",
};
