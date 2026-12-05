import {
  METHODOLOGY_CONTENT_STATUSES,
  METHODOLOGY_DATASET_STATUS_ID,
  METHODOLOGY_REVIEW_STATUSES,
  METHODOLOGY_SECTION_IDS,
  getEvaluationLevelAnchorId,
  type MethodologyCount,
  type MethodologyDatasetStatus,
  type MethodologyTerm,
} from "../../domain/research";
import { FontAwesomeIcon } from "../icons/FontAwesomeIcon";
import { Disclosure } from "../research/Disclosure";
import { useAnchorTarget } from "./methodologyTarget";
import { getMemoryKey, IN_PAGE_TARGET_PROPS } from "./methodologyNavigation";
import { LinkedTag } from "./MethodologyTerms";

function pluralize(count: number, singular: string, plural = `${singular}s`) {
  return `${count} ${count === 1 ? singular : plural}`;
}

function CountRow({ label, count }: { label: string; count: number }) {
  return (
    <div className="methodology-count" data-zero={count === 0 ? "true" : undefined}>
      <dt>{label}</dt>
      <dd>{count}</dd>
    </div>
  );
}

function ValueRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="methodology-count" data-kind="value">
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

function StatusCounts<Value extends string>({
  counts,
  terms,
}: {
  counts: readonly MethodologyCount<Value>[];
  terms: readonly MethodologyTerm<Value>[];
}) {
  return (
    <dl className="methodology-counts">
      {counts.map(({ value, count }) => (
        <CountRow
          count={count}
          key={value}
          label={terms.find((term) => term.value === value)?.label ?? value}
        />
      ))}
    </dl>
  );
}

function formatVersions(versions: readonly MethodologyCount[]) {
  if (versions.length === 0) {
    return "None recorded";
  }

  if (versions.length === 1) {
    return versions[0].value;
  }

  return versions.map(({ value, count }) => `${value} (${count})`).join(", ");
}

function getVersionNote(status: MethodologyDatasetStatus) {
  if (status.recordCount === 0) {
    return "No records are loaded.";
  }

  return status.schemaVersions.length <= 1 && status.contentVersions.length <= 1
    ? `All ${pluralize(status.recordCount, "record")} share these versions.`
    : "Records use more than one version; the number of records per version is in brackets.";
}

/** The statuses that hold records, as words: "all published" when one status holds every record. */
function describeCounts<Value extends string>(
  counts: readonly MethodologyCount<Value>[],
  terms: readonly MethodologyTerm<Value>[],
  total: number,
) {
  const held = counts.filter(({ count }) => count > 0);
  const label = (value: Value) => (terms.find((term) => term.value === value)?.label ?? value).toLowerCase();

  if (held.length === 1 && held[0].count === total) return { all: true, text: label(held[0].value) };
  return { all: false, text: held.map(({ count, value }) => `${count} ${label(value)}`).join(", ") };
}

/**
 * The dataset in one sentence, with only the statuses that hold records
 * ("13 records, all published and approved"); the zero counts are in the breakdown.
 */
function describeDataset(status: MethodologyDatasetStatus) {
  if (status.recordCount === 0) return "No records are loaded.";

  const records = pluralize(status.recordCount, "record");
  const content = describeCounts(status.contentStatuses, METHODOLOGY_CONTENT_STATUSES, status.recordCount);
  const review = describeCounts(status.reviewStatuses, METHODOLOGY_REVIEW_STATUSES, status.recordCount);

  if (content.all && review.all) return `${records}, all ${content.text} and ${review.text}.`;
  return `${records}: ${content.all ? `all ${content.text}` : content.text}; review: ${review.all ? `all ${review.text}` : review.text}.`;
}

/**
 * Live status of the normalized research records. Every number is a count
 * of records, so the panel stays honest as research content changes and
 * never turns into a score. One sentence names the statuses that hold
 * records; every count, coverage, and version sits one press away.
 */
export function DatasetStatusPanel({ status }: { status: MethodologyDatasetStatus }) {
  const { isTargeted, anchorProps } = useAnchorTarget(METHODOLOGY_DATASET_STATUS_ID);
  const assessedCoreCount =
    status.coreEvaluationCount
    - status.notEvaluatedCoreEvaluationCount
    - status.notApplicableCoreEvaluationCount;
  const assessedFitCount = status.productFitCount - status.notEvaluatedProductFitCount;
  const hasDateRange =
    status.earliestUpdatedAt !== null && status.earliestUpdatedAt !== status.latestUpdatedAt;

  return (
    <section
      aria-labelledby="dataset-status-title"
      className="methodology-dataset"
      {...IN_PAGE_TARGET_PROPS}
      {...anchorProps}
    >
      <div className="methodology-dataset-head">
        <h2 id="dataset-status-title">
          <FontAwesomeIcon name="database" size={15} />
          <span>Current dataset status</span>
          {isTargeted ? <> <LinkedTag /></> : null}
        </h2>
        <a className="methodology-inline-link" href={`#${METHODOLOGY_SECTION_IDS.contentStatus}`}>
          What the statuses mean
        </a>
      </div>

      <p className="methodology-dataset-summary">{describeDataset(status)}</p>

      <Disclosure
        className="methodology-dataset-breakdown"
        memoryKey={getMemoryKey("dataset-breakdown")}
        openOnTarget
        summary="Full breakdown"
      >
        <p className="methodology-dataset-note">
          Computed from the {pluralize(status.recordCount, "normalized style record")} this page loads, so it
          changes whenever the research changes.{" "}
          <a className="methodology-inline-link" href={`#${getEvaluationLevelAnchorId("not-evaluated")}`}>
            Why gaps stay not evaluated
          </a>
        </p>
        <div className="methodology-dataset-groups">
          <section aria-labelledby="dataset-content-status-title" className="methodology-dataset-group">
            <h3 id="dataset-content-status-title">Content status</h3>
            <StatusCounts counts={status.contentStatuses} terms={METHODOLOGY_CONTENT_STATUSES} />
          </section>

          <section aria-labelledby="dataset-review-status-title" className="methodology-dataset-group">
            <h3 id="dataset-review-status-title">Review status</h3>
            <StatusCounts counts={status.reviewStatuses} terms={METHODOLOGY_REVIEW_STATUSES} />
          </section>

          <section aria-labelledby="dataset-coverage-title" className="methodology-dataset-group">
            <h3 id="dataset-coverage-title">Research coverage</h3>
            <h4 className="methodology-dataset-subhead">
              Core evaluations{" "}
              <span>{status.coreEvaluationCount} in total</span>
            </h4>
            <dl className="methodology-counts">
              <CountRow count={assessedCoreCount} label="With a level" />
              <CountRow count={status.notEvaluatedCoreEvaluationCount} label="Not evaluated" />
              <CountRow count={status.notApplicableCoreEvaluationCount} label="Not applicable" />
            </dl>
            <h4 className="methodology-dataset-subhead">
              Extended evaluations{" "}
              <span>{status.extendedEvaluationCount} in total</span>
            </h4>
            <dl className="methodology-counts">
              <CountRow
                count={status.extendedEvaluationCount - status.notEvaluatedExtendedEvaluationCount}
                label="With a level"
              />
              <CountRow count={status.notEvaluatedExtendedEvaluationCount} label="Not evaluated" />
            </dl>
            <h4 className="methodology-dataset-subhead">
              Product fit{" "}
              <span>{status.productFitCount} in total</span>
            </h4>
            <dl className="methodology-counts">
              <CountRow count={assessedFitCount} label="With a level" />
              <CountRow count={status.notEvaluatedProductFitCount} label="Not evaluated" />
            </dl>
          </section>

          <section aria-labelledby="dataset-versions-title" className="methodology-dataset-group">
            <h3 id="dataset-versions-title">Versions</h3>
            <dl className="methodology-counts">
              <ValueRow label="Schema" value={formatVersions(status.schemaVersions)} />
              <ValueRow label="Content" value={formatVersions(status.contentVersions)} />
              <ValueRow label="Latest update" value={status.latestUpdatedAt ?? "None recorded"} />
              {hasDateRange && status.earliestUpdatedAt ? (
                <ValueRow label="Earliest update" value={status.earliestUpdatedAt} />
              ) : null}
            </dl>
            <p className="methodology-dataset-note">{getVersionNote(status)}</p>
          </section>
        </div>
      </Disclosure>
    </section>
  );
}
