import type { ReviewMetadata } from "./evidence";
import { CONTENT_STATUS_LABELS, REVIEW_STATUS_LABELS } from "./labels";

/**
 * The one research status a reader sees. A record is approved only when its
 * content is published and its review is approved; anything else is still a
 * research draft. The two raw statuses stay available for the accessible
 * description and the Methodology glossary.
 */
export type ResearchStatusLabel = "approved" | "research-draft";

export const RESEARCH_STATUS_LABELS: Readonly<Record<ResearchStatusLabel, string>> = {
  approved: "Approved",
  "research-draft": "Research draft",
};

type ResearchStatusInput = Pick<ReviewMetadata, "contentStatus" | "reviewStatus">;

export function getResearchStatusLabel(review: ResearchStatusInput): ResearchStatusLabel {
  return review.contentStatus === "published" && review.reviewStatus === "approved"
    ? "approved"
    : "research-draft";
}

/** Both raw statuses in words, for the status pill's accessible description. */
export function describeResearchStatus(review: ResearchStatusInput): string {
  return `Content: ${CONTENT_STATUS_LABELS[review.contentStatus]}. Review: ${REVIEW_STATUS_LABELS[review.reviewStatus]}.`;
}
