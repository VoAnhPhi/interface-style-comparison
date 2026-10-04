import type {
  CoreEvaluationCriterion,
  EvolutionPeriod,
  ProductType,
  StyleId,
} from "../../domain/research";
import type { FontAwesomeIconName } from "../icons/FontAwesomeIcon";


/** A local raster under public/style-assets with its intrinsic size (prevents layout shift). */
export type LandingImage = {
  src: string;
  width: number;
  height: number;
};

function image(src: string, width: number, height: number): LandingImage {
  return { src, width, height };
}

/** One representative local asset per catalog style id. */
export const STYLE_IMAGES: Readonly<Record<StyleId, LandingImage>> = {
  // Cropped from the PNG original without its decision-guide panel, whose fit ring shows a numeric score.
  "modern-saas": image("/style-assets/modern-saas/modern-saas-product-gradient-frame.webp", 1346, 992),
  "minimal-clean": image("/style-assets/minimal/minimal-clean-paper-desk.webp", 1400, 900),
  "enterprise-admin": image("/style-assets/enterprise/enterprise-admin-data-grid.webp", 1600, 1000),
  "editorial-portfolio": image("/style-assets/editorial/editorial-furniture-01.webp", 736, 1021),
  glassmorphism: image("/style-assets/glass/glass-forest-backdrop.webp", 1672, 941),
  "neo-brutalism": image("/style-assets/neo-brutal/neo-brutal-poster-texture.webp", 1536, 1024),
  "material-fluent": image("/style-assets/material-fluent/material-fluent-surface-stack.webp", 1672, 941),
  neumorphism: image("/style-assets/neumorphism/neumorphism-soft-surface-cool.webp", 1717, 916),
  "flat-design": image("/style-assets/flat/flat-design-dossier-layout-b.webp", 1536, 1024),
  skeuomorphism: image("/style-assets/skeuomorphic/skeuomorphic-paper-texture.webp", 1536, 1024),
  claymorphism: image("/style-assets/clay/clay-soft-3d-object-bloom.webp", 1536, 1024),
  "dark-futuristic": image("/style-assets/dark-tech/dark-tech-signal-grid-layout-reference.webp", 1672, 941),
  "web20-gloss": image("/style-assets/web20/web20-gloss-layout-option-b-eco-tech-promo.webp", 1672, 941),
};

/**
 * Styles whose only local asset is a bare surface texture, not an interface.
 * In a small history circle it reads as an empty image, so those movements
 * keep the placeholder until an interface reference is added.
 */
export const TEXTURE_ONLY_STYLES: ReadonlySet<StyleId> = new Set(["skeuomorphism"]);

export type FeaturedDirection = {
  id: StyleId;
  /** Landing editorial label; not a research classification. */
  label: string;
  image: LandingImage;
};

/** The six catalog cards, in the accepted bento order. */
export const FEATURED_DIRECTIONS: readonly FeaturedDirection[] = [
  { id: "modern-saas", label: "Product systems", image: STYLE_IMAGES["modern-saas"] },
  { id: "minimal-clean", label: "Clarity first", image: STYLE_IMAGES["minimal-clean"] },
  { id: "glassmorphism", label: "Layered depth", image: STYLE_IMAGES.glassmorphism },
  { id: "neo-brutalism", label: "Graphic expression", image: STYLE_IMAGES["neo-brutalism"] },
  {
    id: "flat-design",
    label: "Direct interaction",
    image: image("/style-assets/flat/flat-design-dossier-layout-b-teal.webp", 1536, 1024),
  },
  { id: "web20-gloss", label: "Optimistic gloss", image: STYLE_IMAGES["web20-gloss"] },
];

export type CriterionCopy = {
  label: string;
  icon: FontAwesomeIconName;
  description: string;
};

/** Criterion wording follows Spec 3 "Initial Evaluation Criteria". */
export const CRITERION_COPY: Readonly<Record<CoreEvaluationCriterion, CriterionCopy>> = {
  usability: {
    label: "Usability",
    icon: "users",
    description:
      "Interaction clarity, hierarchy, learnability, scanning, task completion, and long-session comfort.",
  },
  accessibility: {
    label: "Accessibility",
    icon: "circle-half-stroke",
    description:
      "Contrast, readability, affordance, state distinction, motion dependency, keyboard interaction, and background interference.",
  },
  "implementation-complexity": {
    label: "Implementation complexity",
    icon: "code-branch",
    description:
      "CSS, component, rendering, responsive, motion, and fallback cost. It describes cost, not quality.",
  },
  scalability: {
    label: "Scalability",
    icon: "layer-group",
    description:
      "Room for more components, workflows, screens, breakpoints, a larger design system, and long-term maintenance.",
  },
  "information-density": {
    label: "Information density",
    icon: "table-columns",
    description:
      "Support for dense data, many actions, tables, long forms, and scan-heavy content. High or low is descriptive, not a verdict.",
  },
  "visual-expression": {
    label: "Visual expression",
    icon: "sparkles",
    description: "Identity, atmosphere, memorability, brand distinction, and expressive composition.",
  },
};

export type CompareTeaserSubject = {
  id: StyleId;
  /** Shown only if the normalized record is missing at runtime. */
  fallbackName: string;
  caption: string;
  image: LandingImage;
};

/** The landing comparison: two styles in one concrete product context. */
export const COMPARE_TEASER: {
  context: ProductType;
  contextLabel: string;
  subjects: readonly [CompareTeaserSubject, CompareTeaserSubject];
} = {
  context: "marketing-landing",
  contextLabel: "marketing landing",
  subjects: [
    {
      id: "modern-saas",
      fallbackName: "Modern SaaS",
      caption: "Clear, scalable, product-focused",
      image: STYLE_IMAGES["modern-saas"],
    },
    {
      id: "glassmorphism",
      fallbackName: "Glassmorphism",
      caption: "Expressive, layered, atmosphere-led",
      image: STYLE_IMAGES.glassmorphism,
    },
  ],
};

export type LandingMovementSource = {
  id: string;
  name: string;
  styleIds: readonly StyleId[];
  period: EvolutionPeriod;
};

export const HISTORY_TEASER_LIMIT = 6;
