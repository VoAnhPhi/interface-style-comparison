import { Link } from "react-router";
import {
  EVOLUTION_SECTION_IDS,
  getContentStatusAnchorId,
  getSourceTypeAnchorId,
  SOURCE_TYPE_LABELS,
  type ResearchSource,
  type ReviewMetadata,
} from "../../domain/research";
import { getMethodologyRoute } from "../../routing/routes";
import { FontAwesomeIcon } from "../icons/FontAwesomeIcon";
import { Disclosure } from "../research/Disclosure";
import { requestScrollTriggerRefresh } from "./motion";
import { describeReview, formatIsoDate, getSourceAnchorId } from "./sources";
import { YearText } from "./YearText";

/** One shared description for every external link, instead of a hidden note per link. */
const NEW_TAB_NOTE_ID = "evo-sources-new-tab";

/** Authors, full date, notes, limitations, and retrieval date: the part a numbered ref opens. */
function SourceDetails({ source }: { source: ResearchSource }) {
  const byline = [
    source.authors.length > 0 ? source.authors.join(", ") : undefined,
    source.publishedAt ? formatIsoDate(source.publishedAt) : undefined,
  ].filter(Boolean).join(" · ");

  if (!byline && !source.notes && source.limitations.length === 0 && !source.retrievedAt) {
    return null;
  }

  return (
    <Disclosure
      className="evo-disclosure evo-source-more"
      memoryKey={`evolution:${getSourceAnchorId(source.id)}`}
      onToggle={requestScrollTriggerRefresh}
      openOnTarget
      summary="Notes and limits"
    >
      {byline ? <p className="evo-source-byline">{byline}</p> : null}
      {source.notes ? (
        <p className="evo-source-notes"><YearText text={source.notes} /></p>
      ) : null}
      {source.limitations.length > 0 ? (
        <p className="evo-source-limits">
          <span className="evo-source-limits-label">Limitations.</span>{" "}
          <YearText text={source.limitations.join(" ")} />
        </p>
      ) : null}
      {source.retrievedAt ? (
        <p className="evo-source-retrieved">Retrieved {formatIsoDate(source.retrievedAt)}</p>
      ) : null}
    </Disclosure>
  );
}

export function EvolutionSources({
  review,
  sources,
}: {
  review?: ReviewMetadata;
  sources: readonly ResearchSource[];
}) {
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
        {review ? (
          <p className="evo-review-line">
            <Link to={getMethodologyRoute(getContentStatusAnchorId(review.contentStatus))}>
              {describeReview(review)}
            </Link>
          </p>
        ) : null}
        <p className="evo-visually-hidden" id={NEW_TAB_NOTE_ID}>Opens in a new tab</p>
      </header>
      <ol className="evo-source-list">
        {sources.map((source, index) => (
          <li
            className="evo-source evo-anchor-target"
            data-evo-reveal=""
            data-in-page-target=""
            id={getSourceAnchorId(source.id)}
            key={source.id}
            tabIndex={-1}
          >
            <span className="evo-source-number" aria-hidden="true">{index + 1}</span>
            <div className="evo-source-body">
              <p className="evo-source-title">
                <span className="evo-visually-hidden">Source {index + 1}: </span>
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
              <SourceDetails source={source} />
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
