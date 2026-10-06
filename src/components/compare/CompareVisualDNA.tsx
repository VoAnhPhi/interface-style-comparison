import { useId } from "react";
import { VISUAL_DNA_LABELS, type CompareResult } from "../../domain/research";
import { FontAwesomeIcon } from "../icons/FontAwesomeIcon";
import { Disclosure } from "../research/Disclosure";
import { DiffMarker, DimensionMeter } from "../research/LevelBadges";
import { formatStyleName } from "./compareLabels";
import { CompareSectionHeading } from "./CompareSectionHeading";

/**
 * The styles are named once, in a numbered legend above the cards. Each card
 * row shows the style's number and its meter, and the meter takes its
 * accessible name from the legend entry.
 */
export function CompareVisualDNA({ comparison }: { comparison: CompareResult }) {
  const legendId = useId();
  const nameId = (styleId: string) => `${legendId}-${styleId}`;
  const styles = comparison.styles.map(({ id, name }, index) => ({ id, name: formatStyleName(name), key: index + 1 }));
  const styleKeys = new Map(styles.map((style) => [style.id, style]));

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
      <ol className="cmp-dna-legend" aria-label="Styles in each card">
        {styles.map((style) => (
          <li key={style.id}>
            <span aria-hidden="true" className="cmp-dna-key">{style.key}</span>
            <span id={nameId(style.id)}>{style.name}</span>
          </li>
        ))}
      </ol>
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
                  <DiffMarker status={row.differs ? "differs" : "same"} />
                </span>
              </div>
              <ul className="cmp-dna-list">
                {row.cells.map((cell) => (
                  <li key={cell.styleId}>
                    <span aria-hidden="true" className="cmp-dna-key">{styleKeys.get(cell.styleId)?.key}</span>
                    <DimensionMeter labelledBy={nameId(cell.styleId)} level={cell.level} />
                  </li>
                ))}
              </ul>
              <Disclosure
                className="cmp-disclosure cmp-disclosure--compact"
                memoryKey={`compare:dna-reasons:${row.dimension}`}
                summary={(
                  <>
                    Why
                    <span className="cmp-visually-hidden">: {VISUAL_DNA_LABELS[row.dimension]}</span>
                  </>
                )}
              >
                <dl className="cmp-reason-list">
                  {row.cells.map((cell) => (
                    <div key={cell.styleId}>
                      <dt>{styleKeys.get(cell.styleId)?.name}</dt>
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
