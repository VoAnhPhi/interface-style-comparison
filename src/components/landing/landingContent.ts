import type {
  CoreEvaluationCriterion,
  EvolutionPeriod,
  ProductType,
  StyleId,
} from "../../domain/research";
import type { FontAwesomeIconName } from "../icons/FontAwesomeIcon";
import { STYLE_IMAGES, type StyleImage } from "../research/styleImagery";


export { STYLE_IMAGES };
export type LandingImage = StyleImage;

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
  { id: "flat-design", label: "Direct interaction", image: STYLE_IMAGES["flat-design"] },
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
