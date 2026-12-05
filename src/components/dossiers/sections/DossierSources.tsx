import { Link } from "react-router";
import {
  getSourceTypeAnchorId,
  RELATIONSHIP_TYPE_LABELS,
  REVIEW_STATUS_LABELS,
  SOURCE_TYPE_LABELS,
  type ResearchSource,
  type ResearchStyle,
  type ReviewStatus,
} from "../../../domain/research";
import { getMethodologyRoute } from "../../../routing/routes";
import { FontAwesomeIcon } from "../../icons/FontAwesomeIcon";
import { getResearchStyleName } from "../detail/detailRecord";
import type { DetailControls } from "../../research/detail/useDetailParam";
import { BreakableText, DetailList } from "./dossierParts";
import { ReadAllLink, ReadAllRecord } from "../../research/detail/ReadAll";

/** Sources per review status, most common first (ties keep source order). */
function countReviewStatuses(sources: readonly ResearchSource[]): [ReviewStatus, number][] {
  const counts = new Map<ReviewStatus, number>();

  for (const source of sources) {
    counts.set(source.review.reviewStatus, (counts.get(source.review.reviewStatus) ?? 0) + 1);
  }

  return [...counts].sort(([, left], [, right]) => right - left);
}

function getCommonStatus(researchStyle: ResearchStyle): ReviewStatus | undefined {
  return countReviewStatuses(researchStyle.sources)[0]?.[0];
}

/**
 * One source's full record: type, publisher and link, notes, limitations, and
 * the claims and relationships that rest on it. The review status shows only
 * where it differs from the status most sources share.
 */
export function SourceDetail({ researchStyle, source }: { researchStyle: ResearchStyle; source: ResearchSource }) {
  const sourceClaims = researchStyle.claims.filter(({ sourceIds }) => sourceIds.includes(source.id));
  const sourceRelationships = researchStyle.relationships.filter(({ sourceIds }) => sourceIds.includes(source.id));
  const commonStatus = getCommonStatus(researchStyle);

  return (
    <div className="detail-record dossier-source">
      <div className="dossier-source-head">
        <Link className="normalized-card-kicker normalized-method-link" to={getMethodologyRoute(getSourceTypeAnchorId(source.type))}>
          {SOURCE_TYPE_LABELS[source.type]}
        </Link>
        {source.review.reviewStatus === commonStatus ? null : (
          <span className="dossier-source-review">{REVIEW_STATUS_LABELS[source.review.reviewStatus]}</span>
        )}
      </div>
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
      {source.notes ? <p>{source.notes}</p> : null}
      <DetailList label="Limitations" values={source.limitations} />
      <DetailList label="Claims using this source" values={sourceClaims.map(({ statement }) => statement)} />
      <DetailList
        label="Relationships using this source"
        values={sourceRelationships.map(
          (relationship) =>
            `${RELATIONSHIP_TYPE_LABELS[relationship.type]} ${getResearchStyleName(relationship.targetStyleId)}`,
        )}
      />
      {source.retrievedAt || source.localReference ? (
        <p className="dossier-source-provenance">
          {source.retrievedAt ? <span>Retrieved {source.retrievedAt}</span> : null}
          {source.localReference ? <code><BreakableText value={source.localReference} /></code> : null}
        </p>
      ) : null}
    </div>
  );
}

export function SourcesReadAll({ researchStyle }: { researchStyle: ResearchStyle }) {
  return researchStyle.sources.map((source) => (
    <article className="detail-record-item" key={source.id}>
      <h3>{source.title}</h3>
      <SourceDetail researchStyle={researchStyle} source={source} />
    </article>
  ));
}

/**
 * The review status of every source in one line; every source with its
 * notes, limitations, and claims is in the panel, and each one also opens from
 * the evidence it supports.
 */
export function DossierSources({ controls, researchStyle }: { controls: DetailControls; researchStyle: ResearchStyle }) {
  const summary = countReviewStatuses(researchStyle.sources)
    .map(([status, count]) => `${count} ${REVIEW_STATUS_LABELS[status].toLowerCase()}`)
    .join(", ");

  return (
    <>
      <p className="dossier-section-lede">Review: {summary}.</p>
      <p className="read-all-row">
        <ReadAllLink controls={controls} kind="source">Read all {researchStyle.sources.length} source notes</ReadAllLink>
      </p>
      <ReadAllRecord label="Source notes">
        <SourcesReadAll researchStyle={researchStyle} />
      </ReadAllRecord>
    </>
  );
}
