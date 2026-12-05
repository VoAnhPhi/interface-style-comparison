import { useEffect, useId, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import type { CompareResult } from "../../domain/research";
import { useRememberedOpen } from "../../routing/disclosureMemory";
import { FontAwesomeIcon } from "../icons/FontAwesomeIcon";
import { formatStyleName } from "./compareLabels";
import { usePublishedHeight } from "../usePublishedHeight";
import "../../styles/disclosure.css";

/** Below this width the matrix is a list of cards, one per criterion. */
const CARD_LAYOUT_QUERY = "(max-width: 719px)";
/** Marks every row's "Why" button, so "Show all reasons" can find them. */
const REASON_TOGGLE_SELECTOR = "[data-reason-toggle]";

/** One matrix row: a name, its tags, a level per style, and the reason behind each level. */
export type MatrixRow = {
  key: string;
  label: string;
  title: ReactNode;
  meta: ReactNode;
  className?: string;
  cells: readonly { styleId: string; badge: ReactNode; reason: ReactNode }[];
};

function subscribeToCardLayout(onChange: () => void) {
  const query = window.matchMedia?.(CARD_LAYOUT_QUERY);

  query?.addEventListener("change", onChange);
  return () => query?.removeEventListener("change", onChange);
}

function readCardLayout(): boolean {
  return window.matchMedia?.(CARD_LAYOUT_QUERY).matches ?? false;
}

/**
 * Only one layout is mounted, so each row has one open state. Switching
 * layouts remounts the rows, and they read that state back from memory.
 */
function useCardLayout(): boolean {
  return useSyncExternalStore(subscribeToCardLayout, readCardLayout, () => false);
}

/** Whether a row's reasons are open, remembered per history entry so Back and reload land on the same content. */
function useReasonsOpen(memoryPrefix: string, rowKey: string) {
  return useRememberedOpen(`${memoryPrefix}:${rowKey}`);
}

type WhyButtonProps = {
  open: boolean;
  controls: string;
  label: string;
  onToggle: () => void;
};

function WhyButton({ open, controls, label, onToggle }: WhyButtonProps) {
  return (
    <button
      aria-controls={controls}
      aria-expanded={open}
      className="cmp-why"
      data-reason-toggle=""
      onClick={onToggle}
      type="button"
    >
      <FontAwesomeIcon className="cmp-why-chevron" name="chevron-down" size={12} />
      Why
      <span className="cmp-visually-hidden">: {label}</span>
    </button>
  );
}

function MatrixTableRow({ memoryPrefix, row }: { memoryPrefix: string; row: MatrixRow }) {
  const [open, setOpen] = useReasonsOpen(memoryPrefix, row.key);
  const detailId = useId();

  return (
    <>
      <tr className={row.className}>
        <th scope="row">
          {row.title}
          <div className="cmp-row-foot">
            {row.meta}
            <WhyButton controls={detailId} label={row.label} onToggle={() => setOpen(!open)} open={open} />
          </div>
        </th>
        {row.cells.map((cell) => <td key={cell.styleId}>{cell.badge}</td>)}
      </tr>
      <tr className={`cmp-row-detail ${row.className ?? ""}`.trim()} hidden={!open} id={detailId}>
        <th scope="row">
          <span className="cmp-micro-label">Reasons</span>
          <span className="cmp-visually-hidden">: {row.label}</span>
        </th>
        {row.cells.map((cell) => (
          <td key={cell.styleId}>
            {cell.reason}
          </td>
        ))}
      </tr>
    </>
  );
}

function MatrixTable({
  caption,
  comparison,
  firstColumn,
  memoryPrefix,
  rows,
}: {
  caption: string;
  comparison: CompareResult;
  firstColumn: string;
  memoryPrefix: string;
  rows: readonly MatrixRow[];
}) {
  const tableRef = useRef<HTMLTableElement>(null);

  // The sticky header row's height keeps keyboard focus in the rows below it visible.
  usePublishedHeight(tableRef, ":scope > thead", "--cmp-matrix-head-height");

  return (
    <div className="cmp-matrix-wrap">
      <table className="cmp-matrix" data-count={comparison.styles.length} ref={tableRef}>
        <caption className="cmp-visually-hidden">{caption}</caption>
        <thead>
          <tr>
            <th scope="col">{firstColumn}</th>
            {comparison.styles.map((style) => <th key={style.id} scope="col">{formatStyleName(style.name)}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => <MatrixTableRow key={row.key} memoryPrefix={memoryPrefix} row={row} />)}
        </tbody>
      </table>
    </div>
  );
}

function MatrixCard({ memoryPrefix, names, row }: { memoryPrefix: string; names: ReadonlyMap<string, string>; row: MatrixRow }) {
  const [open, setOpen] = useReasonsOpen(memoryPrefix, row.key);
  const detailId = useId();

  return (
    <li>
      <article className={`cmp-card cmp-criterion-card ${row.className ?? ""}`.trim()}>
        <div className="cmp-criterion-card-head">
          <h3 className="cmp-criterion-card-title">{row.title}</h3>
          <WhyButton controls={detailId} label={row.label} onToggle={() => setOpen(!open)} open={open} />
        </div>
        {row.meta}
        <ul className="cmp-criterion-entries">
          {row.cells.map((cell) => (
            <li key={cell.styleId}>
              <span className="cmp-entry-name">{names.get(cell.styleId)}</span>
              {cell.badge}
            </li>
          ))}
        </ul>
        <div className="cmp-card-reasons" hidden={!open} id={detailId}>
          {row.cells.map((cell) => (
            <div className="cmp-card-reason" key={cell.styleId}>
              <span className="cmp-entry-name">{names.get(cell.styleId)}</span>
              {cell.reason}
            </div>
          ))}
        </div>
      </article>
    </li>
  );
}

function getReasonToggles(groupId: string): HTMLButtonElement[] {
  return Array.from(document.getElementById(groupId)?.querySelectorAll<HTMLButtonElement>(REASON_TOGGLE_SELECTOR) ?? []);
}

/**
 * Opens or closes every row's reasons, for reading top to bottom, find in
 * page, or print. Like ExpandAllButton, the label says what a press does and
 * the button carries no pressed or expanded state. Each row keeps its own
 * remembered state, so the press goes through every row's "Why" button.
 */
function ShowAllReasonsButton({ groupId }: { groupId: string }) {
  const [allOpen, setAllOpen] = useState(false);

  useEffect(() => {
    const group = document.getElementById(groupId);
    if (!group) return undefined;

    const sync = () => {
      const toggles = getReasonToggles(groupId);
      setAllOpen(toggles.length > 0 && toggles.every((toggle) => toggle.getAttribute("aria-expanded") === "true"));
    };

    sync();
    // Rows toggle one by one, and a layout switch or a new context replaces them.
    const observer = new MutationObserver(sync);
    observer.observe(group, { attributeFilter: ["aria-expanded"], childList: true, subtree: true });

    return () => observer.disconnect();
  }, [groupId]);

  const handleClick = () => {
    const nextOpen = !allOpen;

    getReasonToggles(groupId).forEach((toggle) => {
      if ((toggle.getAttribute("aria-expanded") === "true") !== nextOpen) toggle.click();
    });
  };

  return (
    <button aria-controls={groupId} className="disclosure-expand-all" onClick={handleClick} type="button">
      <FontAwesomeIcon name={allOpen ? "minus" : "plus"} size={12} />
      <span>{allOpen ? "Hide all reasons" : "Show all reasons"}</span>
    </button>
  );
}

/**
 * Rows aligned across the compared styles: a table with one column per style
 * on wide screens, one card per row on phones. Each row's reasons open in
 * place under it ("Why"), and one button opens every row's reasons.
 */
export function CompareMatrix({
  caption,
  comparison,
  firstColumn,
  memoryPrefix,
  note,
  rows,
}: {
  /** Names the table for assistive technology. */
  caption: string;
  comparison: CompareResult;
  /** Heading of the first column, the rows' kind. */
  firstColumn: string;
  /** Prefix of each row's remembered open state. */
  memoryPrefix: string;
  /** A line beside "Show all reasons", such as how missing research shows. */
  note?: ReactNode;
  rows: readonly MatrixRow[];
}) {
  const names = new Map(comparison.styles.map(({ id, name }) => [id, formatStyleName(name)]));
  const isCardLayout = useCardLayout();
  const rowsId = useId();

  return (
    <>
      <div className="cmp-matrix-bar">
        {note}
        <ShowAllReasonsButton groupId={rowsId} />
      </div>
      <div className="cmp-matrix-rows" id={rowsId}>
        {isCardLayout ? (
          <ul className="cmp-matrix-cards">
            {rows.map((row) => <MatrixCard key={row.key} memoryPrefix={memoryPrefix} names={names} row={row} />)}
          </ul>
        ) : (
          <MatrixTable caption={caption} comparison={comparison} firstColumn={firstColumn} memoryPrefix={memoryPrefix} rows={rows} />
        )}
      </div>
    </>
  );
}
