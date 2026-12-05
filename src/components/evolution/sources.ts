import {
  CONTENT_STATUS_LABELS,
  REVIEW_STATUS_LABELS,
  type ResearchSource,
  type ReviewMetadata,
} from "../../domain/research";

export type SourceLookup = {
  byId: ReadonlyMap<string, ResearchSource>;
  /** 1-based position in the Sources list. */
  numberById: ReadonlyMap<string, number>;
};

export function createSourceLookup(sources: readonly ResearchSource[]): SourceLookup {
  return {
    byId: new Map(sources.map((source) => [source.id, source])),
    numberById: new Map(sources.map((source, index) => [source.id, index + 1])),
  };
}

/** Anchor of a source entry in the page's Sources list. */
export function getSourceAnchorId(sourceId: string): string {
  return `source-${sourceId}`;
}

const dateFormatter = new Intl.DateTimeFormat("en", {
  day: "numeric",
  month: "long",
  timeZone: "UTC",
  year: "numeric",
});

/** Formats an ISO `YYYY-MM-DD` date such as "June 25, 2014". */
export function formatIsoDate(isoDate: string): string {
  return dateFormatter.format(new Date(`${isoDate}T00:00:00Z`));
}

export function describeSource(source: ResearchSource): string {
  const parts = [source.title, source.publisher, source.publishedAt?.slice(0, 4)]
    .filter((part): part is string => Boolean(part));

  return parts.join(", ");
}

export function describeReview(review: ReviewMetadata): string {
  const parts = [
    CONTENT_STATUS_LABELS[review.contentStatus],
    REVIEW_STATUS_LABELS[review.reviewStatus],
  ];

  if (review.reviewedAt) {
    parts.push(`checked ${formatIsoDate(review.reviewedAt)}`);
  }

  parts.push(`version ${review.version}`);
  return parts.join(" · ");
}

/** A source as the page numbers it: "3. Microsoft Unveils Windows Phone 7 Series". */
export function getSourceTitle(source: ResearchSource, index: number): string {
  return `${index + 1}. ${source.title}`;
}
