import { VISUAL_DNA_LABELS, type CompareResult } from "../../domain/research";
import { FontAwesomeIcon } from "../icons/FontAwesomeIcon";
import { Disclosure } from "../research/Disclosure";
import { DiffMarker, DimensionMeter } from "../research/LevelBadges";
import { formatStyleName } from "./compareLabels";
import { CompareSectionHeading } from "./CompareSectionHeading";

export function CompareVisualDNA({ comparison }: { comparison: CompareResult }) {
  const names = new Map(comparison.styles.map(({ id, name }) => [id, formatStyleName(name)]));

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
                  <DiffMarker
                    detail={row.differs ? "Levels differ" : "Same level"}
                    status={row.differs ? "differs" : "same"}
                  />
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
              <Disclosure
                className="cmp-disclosure cmp-disclosure--compact"
                memoryKey={`compare:dna-reasons:${row.dimension}`}
                summary="Why these levels"
              >
                <dl className="cmp-reason-list">
                  {row.cells.map((cell) => (
                    <div key={cell.styleId}>
                      <dt>{names.get(cell.styleId)}</dt>
                      <dd>{cell.reason}</dd>
                    </div>
                  ))}
                </dl>
              </Disclosure>
            </article>
          </li>
        ))}
      </ul>
    </section>
  );
}
