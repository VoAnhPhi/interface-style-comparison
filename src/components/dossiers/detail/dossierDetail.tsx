import type { ReactNode } from "react";
import {
  CRITERION_LABELS,
  DETAIL_ALL,
  PRODUCT_TYPE_LABELS,
  VISUAL_DNA_DIMENSIONS,
  VISUAL_DNA_LABELS,
  type DetailIds,
  type DetailKind,
  type DetailRef,
  type ResearchStyle,
} from "../../../domain/research";
import { DnaDetail, DnaReadAll } from "../sections/DossierVisualDNA";
import { EvaluationDetail, EvaluationReadAll } from "../sections/DossierEvaluation";
import { FitDetail, FitReadAll } from "../sections/DossierProductFit";
import { RelationDetail, RelationReadAll } from "../sections/DossierRelated";
import { getOrderedEvaluations, getOrderedFits, getOutgoingRelationships, getRelationshipTitle } from "./detailRecord";
import { SourceDetail, SourcesReadAll } from "../sections/DossierSources";
import type { DetailStep, DetailView } from "../../research/detail/DetailPanel";
import type { DetailControls } from "../../research/detail/useDetailParam";

type DossierKind = Extract<DetailKind, "dna" | "evaluation" | "fit" | "relation" | "source">;

type Item = { id: string; title: string; body: (controls: DetailControls) => ReactNode };

type KindSpec = {
  /** Above the title of one item. */
  label: string;
  /** Title of the read-all view. */
  allTitle: (count: number) => string;
  items: Item[];
  all: (controls: DetailControls) => ReactNode;
};

function getKinds(researchStyle: ResearchStyle): Record<DossierKind, KindSpec> {
  return {
    dna: {
      label: "Visual DNA",
      allTitle: (count) => `All ${count} Visual DNA reasons`,
      items: VISUAL_DNA_DIMENSIONS.map((dimension) => ({
        id: dimension,
        title: VISUAL_DNA_LABELS[dimension],
        body: () => <DnaDetail dimension={dimension} researchStyle={researchStyle} />,
      })),
      all: () => <DnaReadAll researchStyle={researchStyle} />,
    },
    evaluation: {
      label: "Evaluation",
      allTitle: (count) => `All ${count} evaluation reasons`,
      items: getOrderedEvaluations(researchStyle).map((evaluation) => ({
        id: evaluation.criterion,
        title: CRITERION_LABELS[evaluation.criterion],
        body: (controls) => <EvaluationDetail controls={controls} evaluation={evaluation} researchStyle={researchStyle} />,
      })),
      all: (controls) => <EvaluationReadAll controls={controls} researchStyle={researchStyle} />,
    },
    fit: {
      label: "Product fit",
      allTitle: (count) => `All ${count} product fit reasons`,
      items: getOrderedFits(researchStyle).map((fit) => ({
        id: fit.productType,
        title: PRODUCT_TYPE_LABELS[fit.productType],
        body: (controls) => <FitDetail controls={controls} fit={fit} researchStyle={researchStyle} />,
      })),
      all: (controls) => <FitReadAll controls={controls} researchStyle={researchStyle} />,
    },
    relation: {
      label: "Related direction",
      allTitle: (count) => `All ${count} related directions`,
      items: getOutgoingRelationships(researchStyle).map((relationship) => ({
        id: relationship.id,
        title: getRelationshipTitle(relationship),
        body: (controls) => <RelationDetail controls={controls} relationship={relationship} researchStyle={researchStyle} />,
      })),
      all: (controls) => <RelationReadAll controls={controls} researchStyle={researchStyle} />,
    },
    source: {
      label: "Source",
      allTitle: (count) => `All ${count} source notes`,
      items: researchStyle.sources.map((source) => ({
        id: source.id,
        title: source.title,
        body: () => <SourceDetail researchStyle={researchStyle} source={source} />,
      })),
      all: () => <SourcesReadAll researchStyle={researchStyle} />,
    },
  };
}

/** Every item a dossier can open, per kind; the URL key is checked against these. */
export function getDossierDetailIds(researchStyle: ResearchStyle | undefined): DetailIds {
  if (!researchStyle) return {};

  const kinds = getKinds(researchStyle);
  return Object.fromEntries(
    Object.entries(kinds).map(([kind, spec]) => [kind, new Set(spec.items.map(({ id }) => id))]),
  );
}

function step(kind: DossierKind, item: Item | undefined): DetailStep | undefined {
  return item ? { ref: { kind, id: item.id }, label: item.title } : undefined;
}

/** What the panel shows for an item of this dossier, with the items before and after it. */
export function getDossierDetailView(
  researchStyle: ResearchStyle | undefined,
  ref: DetailRef | null,
  controls: DetailControls,
): DetailView | null {
  if (!researchStyle || !ref) return null;

  const kinds = getKinds(researchStyle);
  if (!(ref.kind in kinds)) return null;

  const kind = ref.kind as DossierKind;
  const spec = kinds[kind];

  if (ref.id === DETAIL_ALL) {
    return { kindLabel: spec.label, title: spec.allTitle(spec.items.length), body: spec.all(controls) };
  }

  const index = spec.items.findIndex(({ id }) => id === ref.id);
  if (index < 0) return null;

  const item = spec.items[index];
  return {
    kindLabel: spec.label,
    title: item.title,
    body: item.body(controls),
    previous: step(kind, spec.items[index - 1]),
    next: step(kind, spec.items[index + 1]),
  };
}
