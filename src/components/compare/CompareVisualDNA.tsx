import { VISUAL_DNA_LABELS, type CompareResult } from "../../domain/research";
import { FontAwesomeIcon } from "../icons/FontAwesomeIcon";
import { DiffMarker, DimensionMeter } from "../research/LevelBadges";
import { CompareMatrix, type MatrixRow } from "./CompareMatrix";
import { CompareSectionHeading } from "./CompareSectionHeading";

/**
 * The eight dimensions as rows aligned across the styles, like the criteria:
 * the same meter in each style's column, so a difference reads across a row.
 * Each row's reasons open in place.
 */
export function CompareVisualDNA({ comparison }: { comparison: CompareResult }) {
  const rows: MatrixRow[] = comparison.visualDNA.map((row) => ({
    key: row.dimension,
    label: VISUAL_DNA_LABELS[row.dimension],
    className: row.isFocus ? "is-focus" : undefined,
    title: <span className="cmp-criterion-name">{VISUAL_DNA_LABELS[row.dimension]}</span>,
    meta: (
      <span className="cmp-row-meta">
        {row.isFocus ? (
          <span className="cmp-tag cmp-tag--focus">
            <FontAwesomeIcon name="compass" size={12} />
            Read first
          </span>
        ) : null}
        <DiffMarker status={row.differs ? "differs" : "same"} />
      </span>
    ),
    cells: row.cells.map((cell) => ({
      styleId: cell.styleId,
      badge: <DimensionMeter level={cell.level} />,
      reason: <p className="cmp-cell-text">{cell.reason}</p>,
    })),
  }));

  return (
    <section aria-labelledby="cmp-dna-title" className="cmp-section" id="visual-dna">
      <CompareSectionHeading
        description={comparison.focus
          ? `Descriptive, not ranked. "Read first" dimensions matter most for ${comparison.contextName}.`
          : "Descriptive, not ranked: the right level depends on context."}
        id="cmp-dna-title"
        kicker="Visual DNA"
        title="Visual DNA comparison"
      />
      <CompareMatrix
        caption={`Visual DNA of ${comparison.styles.map(({ name }) => name).join(", ")}`}
        comparison={comparison}
        firstColumn="Dimension"
        memoryPrefix="compare:dna-reasons"
        rows={rows}
      />
    </section>
  );
}
