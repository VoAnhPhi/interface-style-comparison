import { VISUAL_DNA_LABELS, type CompareResult } from "../../domain/research";
import { FontAwesomeIcon } from "../icons/FontAwesomeIcon";
import { DimensionMeter } from "../research/LevelBadges";
import { formatStyleName } from "./compareLabels";
import { CompareSectionHeading } from "./CompareSectionHeading";

export function CompareVisualDNA({ comparison }: { comparison: CompareResult }) {
  const names = new Map(comparison.styles.map(({ id, name }) => [id, formatStyleName(name)]));

  return (
    <section aria-labelledby="cmp-dna-title" className="cmp-section" id="visual-dna">
      <CompareSectionHeading
        description={comparison.focus
          ? `Dimensions marked "Read first" matter most for ${comparison.contextName}.`
          : "Eight descriptive dimensions of how each direction looks and behaves."}
        id="cmp-dna-title"
        kicker="Visual DNA"
        title="Visual DNA comparison"
      />
      <p className="cmp-note">
        <FontAwesomeIcon name="circle-info" size={15} />
        <span>
          Visual DNA describes a direction; it does not rank it. A higher level is not better: the right level depends on
          the product context.
        </span>
      </p>
      <ul className="cmp-dna-grid">
        {comparison.visualDNA.map((row) => (
          <li key={row.dimension}>
            <article className={row.isFocus ? "cmp-card cmp-dna-card is-focus" : "cmp-card cmp-dna-card"}>
              <div className="cmp-dna-head">
                <h3>{VISUAL_DNA_LABELS[row.dimension]}</h3>
                <span className="cmp-row-meta">
                  {row.isFocus ? (
                    <span className="cmp-tag cmp-tag--focus">
                      <FontAwesomeIcon name="compass" size={12} />
                      Read first
                    </span>
                  ) : null}
                  <span className="cmp-row-status">{row.differs ? "Levels differ" : "Same level"}</span>
                </span>
              </div>
              <ul className="cmp-dna-list">
                {row.cells.map((cell) => (
                  <li key={cell.styleId}>
                    <span className="cmp-dna-name">{names.get(cell.styleId)}</span>
                    <DimensionMeter level={cell.level} />
                  </li>
                ))}
              </ul>
              <details className="cmp-details">
                <summary>Why these levels</summary>
                <dl className="cmp-reason-list">
                  {row.cells.map((cell) => (
                    <div key={cell.styleId}>
                      <dt>{names.get(cell.styleId)}</dt>
                      <dd>{cell.reason}</dd>
                    </div>
                  ))}
                </dl>
              </details>
            </article>
          </li>
        ))}
      </ul>
    </section>
  );
}
