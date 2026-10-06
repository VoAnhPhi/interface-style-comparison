import { Link } from "react-router";
import {
  getSourceTypeAnchorId,
  normalizedResearchStyles,
  RELATIONSHIP_TYPE_LABELS,
  REVIEW_STATUS_LABELS,
  SOURCE_TYPE_LABELS,
  type ResearchSource,
  type ResearchStyle,
  type ReviewStatus,
} from "../../../domain/research";
import { getMethodologyRoute } from "../../../routing/routes";
import { FontAwesomeIcon } from "../../icons/FontAwesomeIcon";
import { Disclosure, DisclosureGroup } from "../../research/Disclosure";
import { BreakableText, DetailList } from "./dossierParts";

const researchStyleNames: ReadonlyMap<string, string> = new Map(
  normalizedResearchStyles.map(({ id, name }) => [id, name]),
);

type SourceRowProps = {
  researchStyle: ResearchStyle;
  source: ResearchSource;
  /** The review status the section summary already states for most sources; rows only mark a different one. */
  commonStatus?: ReviewStatus;
};

function SourceRow({ commonStatus, researchStyle, source }: SourceRowProps) {
  const sourceClaims = researchStyle.claims.filter(({ sourceIds }) => sourceIds.includes(source.id));
  const sourceRelationships = researchStyle.relationships.filter(({ sourceIds }) => sourceIds.includes(source.id));

  return (
    <article className="dossier-source">
      <div className="dossier-source-head">
        <Link className="normalized-card-kicker normalized-method-link" to={getMethodologyRoute(getSourceTypeAnchorId(source.type))}>
          {SOURCE_TYPE_LABELS[source.type]}
        </Link>
        {source.review.reviewStatus === commonStatus ? null : (
          <span className="dossier-source-review">{REVIEW_STATUS_LABELS[source.review.reviewStatus]}</span>
        )}
      </div>
      <h4>{source.title}</h4>
      <div className="dossier-source-meta">
        {source.publisher ? <span>{source.publisher}</span> : null}
        {source.url ? (
          <a
            aria-label={`View source: ${source.title} (opens in a new tab)`}
            className="normalized-source-link"
            href={source.url}
            rel="noreferrer"
            target="_blank"
          >
            View source
            <FontAwesomeIcon name="arrow-up-right-from-square" size={11} />
          </a>
        ) : null}
      </div>
      <Disclosure
        className="dossier-row dossier-row-inline"
        memoryKey={`${researchStyle.id}:sources:${source.id}`}
        summary={<span className="dossier-row-label">Notes</span>}
        summaryLabel={`Notes: ${source.title}`}
      >
        {source.notes ? <p>{source.notes}</p> : null}
        <DetailList label="Limitations" values={source.limitations} />
        <DetailList label="Claims using this source" values={sourceClaims.map(({ statement }) => statement)} />
        <DetailList
          label="Relationships using this source"
          values={sourceRelationships.map(
            (relationship) =>
              `${RELATIONSHIP_TYPE_LABELS[relationship.type]} ${
                researchStyleNames.get(relationship.targetStyleId) ?? relationship.targetStyleId
              }`,
          )}
        />
        {source.retrievedAt || source.localReference ? (
          <p className="dossier-source-provenance">
            {source.retrievedAt ? <span>Retrieved {source.retrievedAt}</span> : null}
            {source.localReference ? <code><BreakableText value={source.localReference} /></code> : null}
          </p>
        ) : null}
      </Disclosure>
    </article>
  );
}

/** Sources per review status, most common first (ties keep source order). */
function countReviewStatuses(sources: readonly ResearchSource[]): [ReviewStatus, number][] {
  const counts = new Map<ReviewStatus, number>();

  for (const source of sources) {
    counts.set(source.review.reviewStatus, (counts.get(source.review.reviewStatus) ?? 0) + 1);
  }

  return [...counts].sort(([, left], [, right]) => right - left);
}

/**
 * Every source in one line; notes, limitations, and claims open below. The
 * lede states the review status of every source, so a row repeats it only
 * when the row differs from the most common status.
 */
export function DossierSources({ groupId, researchStyle }: { groupId: string; researchStyle: ResearchStyle }) {
  const statusCounts = countReviewStatuses(researchStyle.sources);
  const summary = statusCounts
    .map(([status, count]) => `${count} ${REVIEW_STATUS_LABELS[status].toLowerCase()}`)
    .join(", ");
  const commonStatus = statusCounts[0]?.[0];

  return (
    <>
      <p className="dossier-section-lede">Review: {summary}.</p>
      <DisclosureGroup className="dossier-rows" id={groupId}>
        {researchStyle.sources.map((source) => (
          <SourceRow commonStatus={commonStatus} key={source.id} researchStyle={researchStyle} source={source} />
        ))}
      </DisclosureGroup>
    </>
  );
}
