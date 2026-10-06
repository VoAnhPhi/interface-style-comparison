import { useRef } from "react";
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
import { CriterionLevel, ProductFitBadge } from "../research/LevelBadges";
import { formatStyleName } from "./compareLabels";
import { CompareSectionHeading } from "./CompareSectionHeading";
import { usePublishedHeight } from "../usePublishedHeight";

const MISSING_RESEARCH_COPY = "This research section is still being reviewed.";

function getRowStatus(row: CompareCriterionRow): string {
  if (!row.comparable) return "Not comparable yet";
  return row.differs ? "Levels differ" : "Same evaluated level";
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

type EvidenceDetailsProps = {
  cell: CompareCriterionCell | CompareProductFitCell;
  isMissing: boolean;
};

/** Conditions, risks, and claim type stay one click away so the matrix stays scannable. */
function EvidenceDetails({ cell, isMissing }: EvidenceDetailsProps) {
  if (isMissing) {
    return (
      <details className="cmp-details">
        <summary>Record note</summary>
        <p>{cell.reason}</p>
      </details>
    );
  }

  if (cell.conditions.length === 0 && cell.risks.length === 0) {
    return <span className="cmp-claim">{CLAIM_TYPE_LABELS[cell.claimType]}</span>;
  }

  return (
    <details className="cmp-details">
      <summary>Conditions and risks</summary>
      <DetailList label="Holds when" values={cell.conditions} />
      <DetailList label="Watch for" values={cell.risks} />
      <span className="cmp-claim">{CLAIM_TYPE_LABELS[cell.claimType]}</span>
    </details>
  );
}

function CriterionCellBody({ cell }: { cell: CompareCriterionCell }) {
  return (
    <>
      <CriterionLevel cell={cell} />
      <p className={cell.isMissing ? "cmp-cell-text is-missing" : "cmp-cell-text"}>
        {cell.isMissing ? MISSING_RESEARCH_COPY : cell.reason}
      </p>
      <EvidenceDetails cell={cell} isMissing={cell.isMissing} />
    </>
  );
}

function FitCellBody({ cell }: { cell: CompareProductFitCell }) {
  return (
    <>
      <ProductFitBadge level={cell.level} />
      <p className={cell.isMissing ? "cmp-cell-text is-missing" : "cmp-cell-text"}>
        {cell.isMissing ? MISSING_RESEARCH_COPY : cell.reason}
      </p>
      <EvidenceDetails cell={cell} isMissing={cell.isMissing} />
    </>
  );
}

function CriterionTitle({ row }: { row: CompareCriterionRow }) {
  return (
    <Link className="cmp-criterion-link" to={getMethodologyRoute(getCriterionAnchorId(row.criterion))}>
      {CRITERION_LABELS[row.criterion]}
    </Link>
  );
}

function CriterionMeta({ row, contextName }: { row: CompareCriterionRow; contextName: string }) {
  return (
    <span className="cmp-row-meta">
      {row.isFocus ? (
        <span className="cmp-tag cmp-tag--focus">
          <FontAwesomeIcon name="compass" size={12} />
          Focus
          <span className="cmp-visually-hidden"> for {contextName}</span>
        </span>
      ) : null}
      <span className="cmp-row-status">{getRowStatus(row)}</span>
      {row.criterion === "implementation-complexity" ? (
        <span className="cmp-row-status">Describes cost, not quality</span>
      ) : null}
    </span>
  );
}

function FitTitle() {
  return (
    <Link className="cmp-criterion-link" to={getMethodologyRoute(METHODOLOGY_SECTION_IDS.productFitLevels)}>
      Product fit
    </Link>
  );
}

function FitMeta({ contextName }: { contextName: string }) {
  return (
    <span className="cmp-row-meta">
      <span className="cmp-tag cmp-tag--focus">
        <FontAwesomeIcon name="compass" size={12} />
        {contextName}
      </span>
    </span>
  );
}

export function CompareCriteria({ comparison }: { comparison: CompareResult }) {
  const names = new Map(comparison.styles.map(({ id, name }) => [id, formatStyleName(name)]));
  const isGeneral = comparison.focus === null;
  const tableRef = useRef<HTMLTableElement>(null);

  // The sticky header row's height keeps keyboard focus in the rows below it visible.
  usePublishedHeight(tableRef, ":scope > thead", "--cmp-matrix-head-height");

  return (
    <section aria-labelledby="cmp-criteria-title" className="cmp-section" id="criteria">
      <CompareSectionHeading
        description={isGeneral
          ? "General context: every core criterion carries equal weight and no product-fit row is shown."
          : `Rows marked as focus matter most for ${comparison.contextName}. Product fit for this context closes the matrix.`}
        id="cmp-criteria-title"
        kicker="Criteria"
        title="Criteria matrix"
      />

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
            {comparison.criteria.map((row) => (
              <tr className={row.isFocus ? "is-focus" : undefined} key={row.criterion}>
                <th scope="row">
                  <CriterionTitle row={row} />
                  <CriterionMeta contextName={comparison.contextName} row={row} />
                </th>
                {row.cells.map((cell) => (
                  <td key={cell.styleId}>
                    <CriterionCellBody cell={cell} />
                  </td>
                ))}
              </tr>
            ))}
            {comparison.productFit ? (
              <tr className="is-fit">
                <th scope="row">
                  <FitTitle />
                  <FitMeta contextName={comparison.productFit.contextName} />
                </th>
                {comparison.productFit.cells.map((cell) => (
                  <td key={cell.styleId}>
                    <FitCellBody cell={cell} />
                  </td>
                ))}
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      <ul className="cmp-matrix-cards">
        {comparison.criteria.map((row) => (
          <li key={row.criterion}>
            <article className={row.isFocus ? "cmp-card cmp-criterion-card is-focus" : "cmp-card cmp-criterion-card"}>
              <h3 className="cmp-criterion-card-title">
                <CriterionTitle row={row} />
              </h3>
              <CriterionMeta contextName={comparison.contextName} row={row} />
              <ul className="cmp-criterion-entries">
                {row.cells.map((cell) => (
                  <li key={cell.styleId}>
                    <span className="cmp-entry-name">{names.get(cell.styleId)}</span>
                    <CriterionCellBody cell={cell} />
                  </li>
                ))}
              </ul>
            </article>
          </li>
        ))}
        {comparison.productFit ? (
          <li>
            <article className="cmp-card cmp-criterion-card is-fit">
              <h3 className="cmp-criterion-card-title">
                <FitTitle />
              </h3>
              <FitMeta contextName={comparison.productFit.contextName} />
              <ul className="cmp-criterion-entries">
                {comparison.productFit.cells.map((cell) => (
                  <li key={cell.styleId}>
                    <span className="cmp-entry-name">{names.get(cell.styleId)}</span>
                    <FitCellBody cell={cell} />
                  </li>
                ))}
              </ul>
            </article>
          </li>
        ) : null}
      </ul>

      <p className="cmp-footnote">
        Levels are qualitative research judgements with reasons, not scores, and there is no total.{" "}
        <Link className="cmp-text-link" to={getMethodologyRoute(METHODOLOGY_SECTION_IDS.evaluationLevels)}>
          How levels are defined
        </Link>
      </p>
    </section>
  );
}
