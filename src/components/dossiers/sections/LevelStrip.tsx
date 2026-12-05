import type { ReactNode } from "react";
import { DETAIL_ALL, type DetailKind, type DetailRef } from "../../../domain/research";
import { DetailLink } from "../detail/DetailPanel";
import { Findable } from "../detail/Findable";
import type { DetailControls } from "../detail/useDetailParam";

export type StripRow = {
  ref: DetailRef;
  label: string;
  /** The level, drawn: a badge or a meter that carries its word. */
  value: ReactNode;
  /** Shown under a flagged row: the risks the record lists for it. */
  note?: ReactNode;
  isFlagged?: boolean;
  isMuted?: boolean;
};

/**
 * One row per item: its name opens the full record in the detail panel, its
 * level sits on the same line, and a flagged item keeps its risks on the page.
 */
export function LevelStrip({ controls, label, rows }: { controls: DetailControls; label: string; rows: readonly StripRow[] }) {
  return (
    <ol aria-label={label} className="level-strip">
      {rows.map((row) => (
        <li
          className={["level-row", row.isFlagged ? "is-flagged" : "", row.isMuted ? "is-muted" : ""].filter(Boolean).join(" ")}
          key={row.ref.id}
        >
          <DetailLink className="level-row-label" controls={controls} detail={row.ref}>
            {row.label}
          </DetailLink>
          <span className="level-row-value">{row.value}</span>
          {row.note ? <div className="level-row-note">{row.note}</div> : null}
        </li>
      ))}
    </ol>
  );
}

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

/** A flagged item's risks as a short list under its row. */
export function RiskNote({ risks }: { risks: readonly string[] }) {
  if (risks.length === 0) return null;

  return (
    <ul className="level-row-risks">
      {risks.map((risk) => <li key={risk}>{risk}</li>)}
    </ul>
  );
}
