import type { StyleId } from "../../domain/research";

/** A local raster under public/style-assets with its intrinsic size (prevents layout shift). */
export type StyleImage = {
  src: string;
  width: number;
  height: number;
};

function image(src: string, width: number, height: number): StyleImage {
  return { src, width, height };
}

/**
 * One representative local asset per catalog style id. The licence of each
 * asset is recorded in public/style-assets/manifest.json.
 */
export const STYLE_IMAGES: Readonly<Record<StyleId, StyleImage>> = {
  // Cropped from the PNG original without its decision-guide panel, whose fit ring shows a numeric score.
  "modern-saas": image("/style-assets/modern-saas/modern-saas-product-gradient-frame.webp", 1346, 992),
  "minimal-clean": image("/style-assets/minimal/minimal-clean-paper-desk.webp", 1400, 900),
  "enterprise-admin": image("/style-assets/enterprise/enterprise-admin-data-grid.webp", 1600, 1000),
  // Every editorial asset has an unknown licence in the manifest; confirm it before giving this image more prominence.
  "editorial-portfolio": image("/style-assets/editorial/editorial-furniture-01.webp", 736, 1021),
  glassmorphism: image("/style-assets/glass/glass-forest-backdrop.webp", 1672, 941),
  "neo-brutalism": image("/style-assets/neo-brutal/neo-brutal-poster-texture.webp", 1536, 1024),
  "material-fluent": image("/style-assets/material-fluent/material-fluent-surface-stack.webp", 1672, 941),
  // A capture of this project's own renderer: a raised panel, an inset field, and raised buttons. The bare surface texture read as an empty tile.
  neumorphism: image("/style-assets/neumorphism/neumorphism-control-panel-capture.webp", 660, 495),
  "flat-design": image("/style-assets/flat/flat-design-dossier-layout-b-teal.webp", 1536, 1024),
  // A capture of this project's own Signal Desk renderer: knobs, meters, and bevelled keys instead of a bare paper texture.
  skeuomorphism: image("/style-assets/skeuomorphic/skeuomorphism-signal-desk-capture.webp", 1324, 993),
  claymorphism: image("/style-assets/clay/clay-soft-3d-object-bloom.webp", 1536, 1024),
  "dark-futuristic": image("/style-assets/dark-tech/dark-tech-signal-grid-layout-reference.webp", 1672, 941),
  "web20-gloss": image("/style-assets/web20/web20-gloss-layout-option-b-eco-tech-promo.webp", 1672, 941),
};

/** Per-style crops for the style cards, where the default centred crop cuts the subject. */
export const STYLE_CARD_OBJECT_POSITIONS: Readonly<Partial<Record<StyleId, string>>> = {
  "editorial-portfolio": "50% 30%",
  // The layout reference reads from its title at the left; a centred crop cuts the title and the first column.
  "flat-design": "0% 50%",
};

/**
 * Two-to-three-word editorial labels shown under a style's name on the
 * landing strip and the Explorer gallery. They are not research
 * classifications and never rank a style.
 */
export const STYLE_CARD_LABELS: Readonly<Record<StyleId, string>> = {
  "modern-saas": "Product systems",
  "minimal-clean": "Clarity first",
  "enterprise-admin": "Dense operations",
  "editorial-portfolio": "Image-led story",
  glassmorphism: "Layered depth",
  "neo-brutalism": "Graphic expression",
  "material-fluent": "Systemized states",
  neumorphism: "Soft tactile controls",
  "flat-design": "Direct interaction",
  skeuomorphism: "Physical metaphor",
  claymorphism: "Playful soft 3D",
  "dark-futuristic": "Technical signal",
  "web20-gloss": "Optimistic gloss",
};
