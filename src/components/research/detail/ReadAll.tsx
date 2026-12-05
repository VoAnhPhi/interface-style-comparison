import type { ReactNode } from "react";
import { DETAIL_ALL, type DetailKind } from "../../../domain/research";
import { DetailLink } from "./DetailPanel";
import { Findable } from "./Findable";
import type { DetailControls } from "./useDetailParam";

/** The one-press way to every item of a kind, in order, in the detail panel. */
export function ReadAllLink({ children, controls, kind }: { children: ReactNode; controls: DetailControls; kind: DetailKind }) {
  return (
    <DetailLink className="read-all-link" controls={controls} detail={{ kind, id: DETAIL_ALL }}>
      {children}
    </DetailLink>
  );
}

/**
 * The full records of a section, folded out of the page but kept in it:
 * find-in-page unfolds them in place and print shows them. Reading them on
 * screen goes through the panel's read-all view.
 */
export function ReadAllRecord({ children, label }: { children: ReactNode; label: string }) {
  return (
    <Findable className="read-all-record" label={label}>
      {children}
    </Findable>
  );
}
