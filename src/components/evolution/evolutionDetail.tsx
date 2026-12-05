import type { ReactNode } from "react";
import { DETAIL_ALL, type DetailIds, type DetailRef } from "../../domain/research";
import type { DetailStep, DetailView } from "../research/detail/DetailPanel";
import type { DetailControls } from "../research/detail/useDetailParam";
import {
  EvolutionReadAll,
  MovementDetail,
  SourceDetail,
  TransitionDetail,
  type EvolutionKind,
  type EvolutionRecord,
} from "./EvolutionDetailParts";
import { getSourceTitle } from "./sources";

type Item = { id: string; title: string; body: (controls: DetailControls) => ReactNode };

type KindSpec = {
  label: string;
  allTitle: (count: number) => string;
  items: Item[];
};

function getKinds(record: EvolutionRecord): Record<EvolutionKind, KindSpec> {
  return {
    movement: {
      label: "Movement",
      allTitle: (count) => `All ${count} movement stories`,
      items: record.movements.map((movement) => ({
        id: movement.id,
        title: movement.name,
        body: (controls) => <MovementDetail controls={controls} movement={movement} record={record} />,
      })),
    },
    transition: {
      label: "Transition",
      allTitle: (count) => `All ${count} transition stories`,
      items: record.transitions.map((transition) => ({
        id: transition.id,
        title: transition.name,
        body: (controls) => <TransitionDetail controls={controls} record={record} transition={transition} />,
      })),
    },
    source: {
      label: "Source",
      allTitle: (count) => `All ${count} source notes`,
      items: record.dataset.sources.map((source, index) => ({
        id: source.id,
        title: getSourceTitle(source, index),
        body: () => <SourceDetail source={source} />,
      })),
    },
  };
}

/** Every item the page can open, per kind; the URL key is checked against these. */
export function getEvolutionDetailIds(record: EvolutionRecord): DetailIds {
  const kinds = getKinds(record);
  return Object.fromEntries(
    Object.entries(kinds).map(([kind, spec]) => [kind, new Set(spec.items.map(({ id }) => id))]),
  );
}

function step(kind: EvolutionKind, item: Item | undefined): DetailStep | undefined {
  return item ? { ref: { kind, id: item.id }, label: item.title } : undefined;
}

/** What the panel shows for an item of the page, with the items before and after it. */
export function getEvolutionDetailView(
  record: EvolutionRecord,
  ref: DetailRef | null,
  controls: DetailControls,
): DetailView | null {
  if (!ref) return null;

  const kinds = getKinds(record);
  if (!(ref.kind in kinds)) return null;

  const kind = ref.kind as EvolutionKind;
  const spec = kinds[kind];

  if (ref.id === DETAIL_ALL) {
    return {
      kindLabel: spec.label,
      title: spec.allTitle(spec.items.length),
      body: <EvolutionReadAll controls={controls} kind={kind} record={record} />,
    };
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
