import type { DesignStyle } from "../../data/designStyles";
import { EVALUATION_CRITERIA, VISUAL_DNA_DIMENSIONS, type ResearchStyle } from "../../domain/research";
import type { DossierTab } from "./types";

export type ResearchSectionKey =
  | "overview"
  | "visual-dna"
  | "implementation"
  | "patterns"
  | "same-context"
  | "evaluation"
  | "product-fit"
  | "related"
  | "sources";

type ResearchSectionConfig = {
  key: ResearchSectionKey;
  /** Short label in the section nav. */
  label: string;
  /** The section heading. */
  title: string;
  /** What the section holds, shown as a chip beside the heading instead of a subtitle. */
  count?: (researchStyle: ResearchStyle, style: DesignStyle) => string;
};

export function countLabel(count: number, singular: string, plural = `${singular}s`) {
  return `${count} ${count === 1 ? singular : plural}`;
}

/**
 * The nine normalized research sections, in page order: what the style is and
 * its levels, how it rates and where it fits, then the specimen, patterns, and
 * implementation, related directions, and sources (layout redesign, phase 1).
 * Their keys are the stable section ids (`normalized-<style>-<key>`) that
 * links, the section nav, and a future grounding export can cite.
 */
export const RESEARCH_SECTIONS: readonly ResearchSectionConfig[] = [
  { key: "overview", label: "Overview", title: "Overview" },
  {
    key: "visual-dna",
    label: "Visual DNA",
    title: "Visual DNA",
    count: () => countLabel(VISUAL_DNA_DIMENSIONS.length, "dimension"),
  },
  {
    key: "evaluation",
    label: "Evaluation",
    title: "Evaluation",
    count: () => countLabel(EVALUATION_CRITERIA.length, "criterion", "criteria"),
  },
  {
    key: "product-fit",
    label: "Product fit",
    title: "Product fit",
    count: (researchStyle) => countLabel(researchStyle.productFit.length, "context"),
  },
  {
    key: "same-context",
    label: "Specimens",
    title: "Same-context specimens",
    count: (researchStyle) => countLabel(researchStyle.scenarioIds.length, "scenario"),
  },
  {
    key: "patterns",
    label: "Patterns",
    title: "Patterns",
    count: (_researchStyle, style) => countLabel(style.commonPatterns.length, "pattern"),
  },
  { key: "implementation", label: "Implementation", title: "Reference implementation" },
  {
    key: "related",
    label: "Related",
    title: "Related directions",
    count: (researchStyle) =>
      countLabel(
        researchStyle.relationships.filter(({ sourceStyleId }) => sourceStyleId === researchStyle.id).length,
        "link",
      ),
  },
  {
    key: "sources",
    label: "Sources",
    title: "Sources",
    count: (researchStyle) => countLabel(researchStyle.sources.length, "source"),
  },
];

/**
 * Renderer reference sections, named apart from the research sections of the
 * same topic. Strengths and Anatomy stay on the page with their ids but leave
 * the section nav: they repeat research sections in a shorter form.
 */
export const REFERENCE_SECTIONS: ReadonlyArray<{ id: DossierTab; label: string; navLabel?: string }> = [
  { id: "overview", label: "Strengths and risks" },
  { id: "tokens", label: "Tokens", navLabel: "Tokens" },
  { id: "patterns", label: "Anatomy and patterns" },
  { id: "examples", label: "Examples", navLabel: "Examples" },
];

export function getResearchSectionId(styleId: string, key: ResearchSectionKey) {
  return `normalized-${styleId}-${key}`;
}

export function getReferenceSectionId(styleId: string, id: DossierTab | "reference") {
  return `dossier-${styleId}-${id}`;
}

export type SectionLink = { id: string; label: string };

/** In page order: the visual reference leads, the research record follows. */
export function getSectionLinks(styleId: string, hasResearch: boolean): SectionLink[] {
  return [
    { id: getReferenceSectionId(styleId, "reference"), label: "Visual reference" },
    ...REFERENCE_SECTIONS.flatMap(({ id, navLabel }) =>
      navLabel ? [{ id: getReferenceSectionId(styleId, id), label: navLabel }] : [],
    ),
    ...(hasResearch
      ? RESEARCH_SECTIONS.map(({ key, label }) => ({ id: getResearchSectionId(styleId, key), label }))
      : []),
  ];
}
