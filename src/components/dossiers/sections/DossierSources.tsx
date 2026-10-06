import { Link } from "react-router";
import {
  getSourceTypeAnchorId,
  normalizedResearchStyles,
  RELATIONSHIP_TYPE_LABELS,
  REVIEW_STATUS_LABELS,
  SOURCE_TYPE_LABELS,
  type ResearchSource,
  type ResearchStyle,
} from "../../../domain/research";
import { getMethodologyRoute } from "../../../routing/routes";
import { FontAwesomeIcon } from "../../icons/FontAwesomeIcon";
import { Disclosure, DisclosureGroup } from "../../research/Disclosure";
import { BreakableText, DetailList } from "./dossierParts";

const researchStyleNames: ReadonlyMap<string, string> = new Map(
  normalizedResearchStyles.map(({ id, name }) => [id, name]),
);

function SourceRow({ researchStyle, source }: { researchStyle: ResearchStyle; source: ResearchSource }) {
  const sourceClaims = researchStyle.claims.filter(({ sourceIds }) => sourceIds.includes(source.id));
  const sourceRelationships = researchStyle.relationships.filter(({ sourceIds }) => sourceIds.includes(source.id));

  return (
    <article className="dossier-source">
      <div className="dossier-source-head">
        <Link className="normalized-card-kicker normalized-method-link" to={getMethodologyRoute(getSourceTypeAnchorId(source.type))}>
          {SOURCE_TYPE_LABELS[source.type]}
        </Link>
        <span className="dossier-source-review">{REVIEW_STATUS_LABELS[source.review.reviewStatus]}</span>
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
        summary={<span className="dossier-row-label">Notes and claims</span>}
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

function summarizeReview(sources: readonly ResearchSource[]) {
  const counts = new Map<string, number>();

  for (const source of sources) {
    const label = REVIEW_STATUS_LABELS[source.review.reviewStatus];
    counts.set(label, (counts.get(label) ?? 0) + 1);
  }

  return [...counts].map(([label, count]) => `${count} ${label.toLowerCase()}`).join(", ");
}

/** Every source in one line with its review state; notes, limitations, and claims open below. */
export function DossierSources({ groupId, researchStyle }: { groupId: string; researchStyle: ResearchStyle }) {
  return (
    <>
      <p className="dossier-section-lede">Review: {summarizeReview(researchStyle.sources)}.</p>
      <DisclosureGroup className="dossier-rows" id={groupId}>
        {researchStyle.sources.map((source) => (
          <SourceRow key={source.id} researchStyle={researchStyle} source={source} />
        ))}
      </DisclosureGroup>
    </>
  );
}
