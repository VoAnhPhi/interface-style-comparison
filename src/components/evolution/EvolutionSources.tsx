import { Link } from "react-router";
import {
  EVOLUTION_SECTION_IDS,
  getSourceTypeAnchorId,
  SOURCE_TYPE_LABELS,
} from "../../domain/research";
import { getMethodologyRoute } from "../../routing/routes";
import { FontAwesomeIcon } from "../icons/FontAwesomeIcon";
import { DetailLink } from "../research/detail/DetailPanel";
import { ReadAllLink, ReadAllRecord } from "../research/detail/ReadAll";
import type { DetailControls } from "../research/detail/useDetailParam";
import { EvolutionReadAll, type EvolutionRecord } from "./EvolutionDetailParts";
import { getSourceAnchorId } from "./sources";

/** One shared description for every external link, instead of a hidden note per link. */
const NEW_TAB_NOTE_ID = "evo-sources-new-tab";

/** The ordered list announces each source's number; the review status sits once, in the page hero. */
export function EvolutionSources({ controls, record }: { controls: DetailControls; record: EvolutionRecord }) {
  const { sources } = record.dataset;
  return (
    <section
      aria-labelledby="evo-sources-title"
      className="evo-section evo-anchor-target"
      data-in-page-target=""
      id={EVOLUTION_SECTION_IDS.sources}
      tabIndex={-1}
    >
      <header className="evo-section-header" data-evo-reveal="">
        <p className="evo-section-index">05 · Evidence</p>
        <h2 id="evo-sources-title">Sources</h2>
        <p>
          {sources.length} external sources, each checked for title, author, and date. The
          numbers on the cards above point here.
        </p>
        <p className="evo-visually-hidden" id={NEW_TAB_NOTE_ID}>Opens in a new tab</p>
      </header>
      <ol className="evo-source-list">
        {sources.map((source, index) => (
          <li
            className="evo-source evo-anchor-target"
            data-in-page-target=""
            id={getSourceAnchorId(source.id)}
            key={source.id}
            tabIndex={-1}
          >
            <span className="evo-source-number" aria-hidden="true">{index + 1}</span>
            <div className="evo-source-body">
              <p className="evo-source-title">
                {source.url ? (
                  <a aria-describedby={NEW_TAB_NOTE_ID} href={source.url} rel="noreferrer" target="_blank">
                    {/* One inline box, so the icon follows the last word when the link is a flex box. */}
                    <span>
                      {source.title}
                      <FontAwesomeIcon className="evo-external-icon" name="arrow-up-right-from-square" size={12} />
                    </span>
                  </a>
                ) : (
                  <span>{source.title}</span>
                )}
              </p>
              <p className="evo-source-meta">
                <span>
                  {[source.publisher, source.publishedAt?.slice(0, 4) ?? "Undated page"]
                    .filter(Boolean)
                    .join(" · ")}
                </span>
                <Link
                  className="evo-source-type"
                  to={getMethodologyRoute(getSourceTypeAnchorId(source.type))}
                >
                  {SOURCE_TYPE_LABELS[source.type]}
                </Link>
              </p>
              <DetailLink
                aria-label={`Notes: ${source.title}`}
                className="evo-source-notes-link"
                controls={controls}
                detail={{ kind: "source", id: source.id }}
              >
                Notes
              </DetailLink>
            </div>
          </li>
        ))}
      </ol>
      <p className="read-all-row">
        <ReadAllLink controls={controls} kind="source">Read all {sources.length} source notes</ReadAllLink>
      </p>
      <ReadAllRecord label="Source notes">
        <EvolutionReadAll controls={controls} kind="source" record={record} />
      </ReadAllRecord>
    </section>
  );
}
