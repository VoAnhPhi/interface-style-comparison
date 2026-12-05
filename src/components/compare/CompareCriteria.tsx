import type { ReactNode } from "react";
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
import { getMethodologyRoute } from "../../routing/routes";
import { FontAwesomeIcon } from "../icons/FontAwesomeIcon";
import { CriterionLevel, DiffMarker, ProductFitBadge, type DiffStatus } from "../research/LevelBadges";
import { CompareMatrix, type MatrixRow } from "./CompareMatrix";
import { CompareSectionHeading } from "./CompareSectionHeading";

const MISSING_RESEARCH_COPY = "This research section is still being reviewed.";
const FIT_ROW_KEY = "product-fit";

type ReasonCell = CompareCriterionCell | CompareProductFitCell;

function getDiffStatus(row: CompareCriterionRow): DiffStatus {
  if (!row.comparable) return "not-comparable";
  return row.differs ? "differs" : "same";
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

function FocusTag({ children }: { children: ReactNode }) {
  return (
    <span className="cmp-tag cmp-tag--focus">
      <FontAwesomeIcon name="compass" size={12} />
      {children}
    </span>
  );
}

function buildRows(comparison: CompareResult): MatrixRow[] {
  const rows: MatrixRow[] = comparison.criteria.map((row) => ({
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
        {/* The caption and the section heading already name the context Focus refers to. */}
        {row.isFocus ? <FocusTag>Focus</FocusTag> : null}
        <DiffMarker status={getDiffStatus(row)} />
        {row.criterion === "implementation-complexity" ? (
          <span className="cmp-row-status">Cost, not quality</span>
        ) : null}
      </span>
    ),
    cells: row.cells.map((cell) => ({ styleId: cell.styleId, badge: <CriterionLevel cell={cell} />, reason: <ReasonBody cell={cell} /> })),
  }));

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
        reason: <ReasonBody cell={cell} />,
      })),
    });
  }

  return rows;
}

export function CompareCriteria({ comparison }: { comparison: CompareResult }) {
  const rows = buildRows(comparison);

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

      <CompareMatrix
        note={(
          <p className="cmp-legend">
            <FontAwesomeIcon name="hourglass-half" size={13} />
            Missing research shows as Not evaluated, never as a neutral level.
          </p>
        )}
        caption={`Core criteria for ${comparison.styles.map(({ name }) => name).join(", ")} in the ${comparison.contextName} context`}
        comparison={comparison}
        firstColumn="Criterion"
        memoryPrefix="compare:reasons"
        rows={rows}
      />

      <p className="cmp-footnote">
        Qualitative judgements with reasons: no scores and no total.{" "}
        <Link className="cmp-text-link" to={getMethodologyRoute(METHODOLOGY_SECTION_IDS.evaluationLevels)}>
          How levels are defined
        </Link>
      </p>
    </section>
  );
}
