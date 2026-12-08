import type { StyleId } from "../../domain/research";

/** A local raster under public/style-assets with its intrinsic size (prevents layout shift). */
export type StyleImage = {
  src: string;
  width: number;
  height: number;
};

export function image(src: string, width: number, height: number): StyleImage {
  return { src, width, height };
}

/**
 * One card thumbnail per catalog style id: a 4:3 capture of the style's own
 * dossier renderer (the first scene under "Visual reference") at a 1920px
 * viewport. Regenerate with scripts/capture-style-thumbnails.mjs after a
 * renderer changes.
 */
function thumbnail(id: StyleId): StyleImage {
  return image(`/style-assets/thumbnails/${id}.webp`, 800, 600);
}

export const STYLE_IMAGES: Readonly<Record<StyleId, StyleImage>> = {
  "modern-saas": thumbnail("modern-saas"),
  "minimal-clean": thumbnail("minimal-clean"),
  "enterprise-admin": thumbnail("enterprise-admin"),
  "editorial-portfolio": thumbnail("editorial-portfolio"),
  glassmorphism: thumbnail("glassmorphism"),
  "neo-brutalism": thumbnail("neo-brutalism"),
  "material-fluent": thumbnail("material-fluent"),
  neumorphism: thumbnail("neumorphism"),
  "flat-design": thumbnail("flat-design"),
  skeuomorphism: thumbnail("skeuomorphism"),
  claymorphism: thumbnail("claymorphism"),
  "dark-futuristic": thumbnail("dark-futuristic"),
  "web20-gloss": thumbnail("web20-gloss"),
  "ibm-carbon": thumbnail("ibm-carbon"),
  "apple-hig": thumbnail("apple-hig"),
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
  "ibm-carbon": "Productive layers",
  "apple-hig": "Glass over content",
};
