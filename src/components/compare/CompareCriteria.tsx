import { useEffect, useId, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { Link } from "react-router";
import {
  CLAIM_TYPE_LABELS,
  CRITERION_LABELS,
  getCriterionAnchorId,
  METHODOLOGY_SECTION_IDS,
  type CompareCriterionCell,
  type CompareCriterionRow,
  type CompareProductFitCell,
  type CompareResult,
} from "../../domain/research";
import { useRememberedOpen } from "../../routing/disclosureMemory";
import { getMethodologyRoute } from "../../routing/routes";
import { FontAwesomeIcon } from "../icons/FontAwesomeIcon";
import { CriterionLevel, DiffMarker, ProductFitBadge, type DiffStatus } from "../research/LevelBadges";
import { formatStyleName } from "./compareLabels";
import { CompareSectionHeading } from "./CompareSectionHeading";
import { usePublishedHeight } from "../usePublishedHeight";
import "../../styles/disclosure.css";

const MISSING_RESEARCH_COPY = "This research section is still being reviewed.";
const FIT_ROW_KEY = "product-fit";
/** Below this width the matrix is a list of cards, one per criterion. */
const CARD_LAYOUT_QUERY = "(max-width: 719px)";
/** Marks every row's "Why" button, so "Show all reasons" can find them. */
const REASON_TOGGLE_SELECTOR = "[data-reason-toggle]";

type ReasonCell = CompareCriterionCell | CompareProductFitCell;

/** One matrix row, normalized so criterion rows and the product-fit row render alike. */
type MatrixRow = {
  key: string;
  label: string;
  title: ReactNode;
  meta: ReactNode;
  className?: string;
  cells: readonly { styleId: string; badge: ReactNode; detail: ReasonCell }[];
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
function useReasonsOpen(rowKey: string) {
  return useRememberedOpen(`compare:reasons:${rowKey}`);
}

function getDiffStatus(row: CompareCriterionRow): { status: DiffStatus; detail: string } {
  if (!row.comparable) return { status: "not-comparable", detail: "Not comparable yet" };
  return row.differs
    ? { status: "differs", detail: "Levels differ" }
    : { status: "same", detail: "Same evaluated level" };
}

function DetailList({ label, values }: { label: string; values: readonly string[] }) {
  if (values.length === 0) return null;

  return (
    <div className="cmp-detail-list">
      <strong>{label}</strong>
      <ul>
        {values.map((value) => <li key={value}>{value}</li>)}
      </ul>
    </div>
  );
}

/** The reason behind one level, with its conditions, risks, and claim type. */
function ReasonBody({ cell }: { cell: ReasonCell }) {
  if (cell.isMissing) {
    return (
      <>
        <p className="cmp-cell-text is-missing">{MISSING_RESEARCH_COPY}</p>
        <p className="cmp-cell-text">
          <span className="cmp-record-note">Record note:</span> {cell.reason}
        </p>
      </>
    );
  }

  return (
    <>
      <p className="cmp-cell-text">{cell.reason}</p>
      <DetailList label="Holds when" values={cell.conditions} />
      <DetailList label="Watch for" values={cell.risks} />
      <span className="cmp-claim">{CLAIM_TYPE_LABELS[cell.claimType]}</span>
    </>
  );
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

function MatrixTableRow({ row }: { row: MatrixRow }) {
  const [open, setOpen] = useReasonsOpen(row.key);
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
            <ReasonBody cell={cell.detail} />
          </td>
        ))}
      </tr>
    </>
  );
}

function MatrixTable({ comparison, rows }: { comparison: CompareResult; rows: readonly MatrixRow[] }) {
  const tableRef = useRef<HTMLTableElement>(null);

  // The sticky header row's height keeps keyboard focus in the rows below it visible.
  usePublishedHeight(tableRef, ":scope > thead", "--cmp-matrix-head-height");

  return (
    <div className="cmp-matrix-wrap">
      <table className="cmp-matrix" data-count={comparison.styles.length} ref={tableRef}>
        <caption className="cmp-visually-hidden">
          Core criteria for {comparison.styles.map(({ name }) => name).join(", ")} in the {comparison.contextName} context
        </caption>
        <thead>
          <tr>
            <th scope="col">Criterion</th>
            {comparison.styles.map((style) => <th key={style.id} scope="col">{formatStyleName(style.name)}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => <MatrixTableRow key={row.key} row={row} />)}
        </tbody>
      </table>
    </div>
  );
}

function MatrixCard({ row, names }: { row: MatrixRow; names: ReadonlyMap<string, string> }) {
  const [open, setOpen] = useReasonsOpen(row.key);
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
              <ReasonBody cell={cell.detail} />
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

function FocusTag({ children }: { children: ReactNode }) {
  return (
    <span className="cmp-tag cmp-tag--focus">
      <FontAwesomeIcon name="compass" size={12} />
      {children}
    </span>
  );
}

function buildRows(comparison: CompareResult): MatrixRow[] {
  const rows: MatrixRow[] = comparison.criteria.map((row) => {
    const diff = getDiffStatus(row);

    return {
      key: row.criterion,
      label: CRITERION_LABELS[row.criterion],
      className: row.isFocus ? "is-focus" : undefined,
      title: (
        <Link className="cmp-criterion-link" to={getMethodologyRoute(getCriterionAnchorId(row.criterion))}>
          {CRITERION_LABELS[row.criterion]}
        </Link>
      ),
      meta: (
        <span className="cmp-row-meta">
          {row.isFocus ? (
            <FocusTag>
              Focus
              <span className="cmp-visually-hidden"> for {comparison.contextName}</span>
            </FocusTag>
          ) : null}
          <DiffMarker detail={diff.detail} status={diff.status} />
          {row.criterion === "implementation-complexity" ? (
            <span className="cmp-row-status">Cost, not quality</span>
          ) : null}
        </span>
      ),
      cells: row.cells.map((cell) => ({ styleId: cell.styleId, badge: <CriterionLevel cell={cell} />, detail: cell })),
    };
  });

  if (comparison.productFit) {
    rows.push({
      key: FIT_ROW_KEY,
      label: "Product fit",
      className: "is-fit",
      title: (
        <Link className="cmp-criterion-link" to={getMethodologyRoute(METHODOLOGY_SECTION_IDS.productFitLevels)}>
          Product fit
        </Link>
      ),
      meta: (
        <span className="cmp-row-meta">
          <FocusTag>{comparison.productFit.contextName}</FocusTag>
        </span>
      ),
      cells: comparison.productFit.cells.map((cell) => ({
        styleId: cell.styleId,
        badge: <ProductFitBadge level={cell.level} />,
        detail: cell,
      })),
    });
  }

  return rows;
}

export function CompareCriteria({ comparison }: { comparison: CompareResult }) {
  const names = new Map(comparison.styles.map(({ id, name }) => [id, formatStyleName(name)]));
  const rows = buildRows(comparison);
  const isCardLayout = useCardLayout();
  const rowsId = useId();

  return (
    <section aria-labelledby="cmp-criteria-title" className="cmp-section" id="criteria">
      <CompareSectionHeading
        description={comparison.focus
          ? `Focus rows matter most for ${comparison.contextName}; product fit closes the matrix.`
          : "General context: every core criterion carries equal weight."}
        id="cmp-criteria-title"
        kicker="Criteria"
        title="Criteria matrix"
      />

      <div className="cmp-matrix-bar">
        <p className="cmp-legend">
          <FontAwesomeIcon name="hourglass-half" size={13} />
          Missing research shows as Not evaluated, never as a neutral level.
        </p>
        <ShowAllReasonsButton groupId={rowsId} />
      </div>

      <div className="cmp-matrix-rows" id={rowsId}>
        {isCardLayout ? (
          <ul className="cmp-matrix-cards">
            {rows.map((row) => <MatrixCard key={row.key} names={names} row={row} />)}
          </ul>
        ) : (
          <MatrixTable comparison={comparison} rows={rows} />
        )}
      </div>

      <p className="cmp-footnote">
        Qualitative judgements with reasons: no scores and no total.{" "}
        <Link className="cmp-text-link" to={getMethodologyRoute(METHODOLOGY_SECTION_IDS.evaluationLevels)}>
          How levels are defined
        </Link>
      </p>
    </section>
  );
}
