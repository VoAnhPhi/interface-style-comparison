import {
  CRITERION_LABELS,
  EVALUATION_CRITERIA,
  EVALUATION_LEVEL_LABELS,
  PRODUCT_TYPE_LABELS,
  USAGE_CONTEXT_LABELS,
  getMovementsInTimelineOrder,
  getUsageHints,
  type EvaluationLevel,
  type EvolutionDataset,
  PRODUCT_TYPES,
  serializeCompareQuery,
  serializeFinderQuery,
  withProductType,
  type ProductFitLevel,
  type ProductType,
  type ResearchStyle,
} from "../../domain/research";
import { getCompareRoute, getFinderRoute, getStyleRoute } from "../../routing/routes";
import { STYLE_CARD_LABELS, STYLE_IMAGES, type StyleImage } from "../research/styleImagery";
import { LANDING_COMPARISON } from "./landingContent";

/** The catalog sizes the landing names in prose, read from the data so they never drift. */
export function getResearchCounts(styles: readonly ResearchStyle[]) {
  return { styles: styles.length, criteria: EVALUATION_CRITERIA.length, productTypes: PRODUCT_TYPES.length };
}

export type LandingFit = {
  styleId: string;
  name: string;
  href: string;
  level: ProductFitLevel;
  reason: string;
  /** A capture of the style's own dossier renderer. */
  image: StyleImage;
};

/** Levels the picker shows: the research's two strongest product-fit levels. */
const SHOWN_LEVELS: readonly ProductFitLevel[] = ["excellent", "high"];

/**
 * The styles the research rates as an excellent or high fit for one product
 * type, excellent first, then catalog order. It reads the records only; the
 * Finder, which also weighs usage, priorities and constraints, gives the full
 * explained answer.
 */
export function getStrongFits(styles: readonly ResearchStyle[], productType: ProductType): LandingFit[] {
  return styles
    .flatMap((style) => {
      const fit = style.productFit.find((entry) => entry.productType === productType);
      return fit && SHOWN_LEVELS.includes(fit.level)
        ? [{
            styleId: style.id,
            name: style.name,
            href: getStyleRoute(style.slug),
            level: fit.level,
            reason: fit.reason,
            image: STYLE_IMAGES[style.id],
          }]
        : [];
    })
    .sort((first, second) => SHOWN_LEVELS.indexOf(first.level) - SHOWN_LEVELS.indexOf(second.level));
}

/** The Finder with this product type already answered, and its usage hints filled in. */
export function getFinderHref(productType: ProductType): string {
  return getFinderRoute(serializeFinderQuery(withProductType(null, productType)));
}

/** The canonical Compare URL for the landing's comparison, built by the Compare domain. */
export const LANDING_COMPARE_HREF = getCompareRoute(serializeCompareQuery(LANDING_COMPARISON));

/** The first `words` words of `text`, with an ellipsis when it was cut. */
export function shorten(text: string, words: number): string {
  const parts = text.split(/\s+/);
  return parts.length <= words ? text : `${parts.slice(0, words).join(" ").replace(/[,;:.]$/, "")}…`;
}

/** Bar length for a qualitative level, 1 (weak) to 5 (very strong); 0 when there is no level to draw. */
const LEVEL_STEPS: Partial<Record<EvaluationLevel, number>> = {
  "very-strong": 5,
  strong: 4,
  moderate: 3,
  "requires-care": 2,
  weak: 1,
};

const COMPARE_CRITERIA = ["usability", "accessibility", "scalability", "information-density", "visual-expression"] as const;

export type FeatureCompareRow = { criterion: string; levels: { label: string; steps: number }[] };

/**
 * Real records for the four tool rows, drawn large: the Finder's answer for
 * a SaaS product, two styles' levels side by side, the latest movements on a
 * year axis, and one judgement with its reason and the sources behind it.
 */
export function getFeatureData(styles: readonly ResearchStyle[], dataset: EvolutionDataset, now: number) {
  const byId = (id: string) => styles.find((style) => style.id === id);
  const [firstId, secondId] = LANDING_COMPARISON.styles;
  const pair = [byId(firstId), byId(secondId)].filter((style): style is ResearchStyle => Boolean(style));

  const compareRows: FeatureCompareRow[] = COMPARE_CRITERIA.map((criterion) => ({
    criterion: CRITERION_LABELS[criterion],
    levels: pair.map((style) => {
      const level = style.evaluations[criterion].level;
      return { label: EVALUATION_LEVEL_LABELS[level], steps: LEVEL_STEPS[level] ?? 0 };
    }),
  }));

  const movements = getMovementsInTimelineOrder(dataset).slice(-6);
  const first = Math.floor(Math.min(...movements.map(({ period }) => period.start)) / 5) * 5;
  const span = now - first;
  const ticks = Array.from({ length: Math.floor(span / 5) + 1 }, (_, index) => first + index * 5);

  const judged = byId("glassmorphism") ?? styles[0];
  const judgement = judged.evaluations.accessibility;
  const sources = judgement.evidence
    .map((id) => judged.sources.find((source) => source.id === id))
    .filter((source): source is ResearchStyle["sources"][number] => Boolean(source));

  return {
    finder: {
      product: PRODUCT_TYPE_LABELS["saas-product"],
      usage: getUsageHints("saas-product").map((usage) => USAGE_CONTEXT_LABELS[usage]),
      fits: getStrongFits(styles, "saas-product").slice(0, 3),
    },
    compare: {
      styles: pair.map((style) => ({ id: style.id, name: style.name, image: STYLE_IMAGES[style.id] })),
      rows: compareRows,
    },
    evolution: {
      ticks: ticks.map((year) => ({ year, at: ((year - first) / span) * 100 })),
      movements: movements.map(({ id, name, period }) => ({
        id,
        name,
        label: period.label,
        from: ((period.start - first) / span) * 100,
        to: (((period.end ?? now) - first) / span) * 100,
        open: period.end === undefined,
      })),
    },
    judgement: {
      style: judged.name,
      criterion: CRITERION_LABELS.accessibility,
      level: EVALUATION_LEVEL_LABELS[judgement.level],
      /** Requires care or weak: the levels the product marks as a risk. */
      flagged: judgement.level === "requires-care" || judgement.level === "weak",
      reason: shorten(judgement.reason, 14),
      sources: sources.slice(0, 2).map(({ id, title, publisher }) => ({ id, title, publisher: publisher ?? "" })),
      sourceCount: sources.length,
    },
  };
}

/** The five renderers in the hero's arc, chosen to look as different as possible; the middle one stands highest. */
const SHOWCASE_IDS = ["claymorphism", "glassmorphism", "neo-brutalism", "web20-gloss", "editorial-portfolio"] as const;

export type ShowcaseCard = { id: string; name: string; label: string; href: string; src: string; width: number; height: number };

/**
 * Portrait captures (600 x 800, public/landing/styles) of each renderer's
 * first scene at a 480px viewport, so each card shows that style's own phone
 * layout.
 */
export function getShowcase(styles: readonly ResearchStyle[]): ShowcaseCard[] {
  return SHOWCASE_IDS.flatMap((id) => {
    const style = styles.find((entry) => entry.id === id);
    return style
      ? [{
          id,
          name: style.name,
          label: STYLE_CARD_LABELS[style.id] ?? "",
          href: getStyleRoute(style.slug),
          src: `/landing/styles/${style.slug}.webp`,
          width: 600,
          height: 800,
        }]
      : [];
  });
}
