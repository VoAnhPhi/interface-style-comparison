import { useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import {
  EVOLUTION_SECTION_IDS,
  METHODOLOGY_SECTION_IDS,
  collectStyleRelationships,
  getContentStatusAnchorId,
  evolutionDataset,
  getMovementsInTimelineOrder,
  normalizedResearchStyles,
  DETAIL_PARAM,
  parseDetailParam,
  withDetailParam,
  type EvolutionMovement,
  type EvolutionTransition,
} from "../../domain/research";
import { getEvolutionRoute, getMethodologyRoute } from "../../routing/routes";
import { useDocumentTitle } from "../../routing/useDocumentTitle";
import { FontAwesomeIcon, type FontAwesomeIconName } from "../icons/FontAwesomeIcon";
import { DetailNotice } from "../research/detail/DetailNotice";
import { DetailPanel } from "../research/detail/DetailPanel";
import { markDetailRemoved, useDetailParam } from "../research/detail/useDetailParam";
import { DisclosureGroup } from "../research/Disclosure";
import { SiteHeader } from "../SiteHeader";
import { usePublishedHeight } from "../usePublishedHeight";
import { EvolutionSectionNav } from "./EvolutionSectionNav";
import { getEvolutionDetailIds, getEvolutionDetailView } from "./evolutionDetail";
import type { EvolutionRecord } from "./EvolutionDetailParts";
import { EvolutionSources } from "./EvolutionSources";
import { createSourceLookup, describeReview } from "./sources";
import { EvolutionTimeline } from "./EvolutionTimeline";
import { useEvolutionMotion, useHashTarget } from "./motion";
import { RelationshipMap } from "./RelationshipMap";
import { TaxonomyGuide } from "./TaxonomyGuide";
import { TransitionStories } from "./TransitionStories";
import "../../styles/evolution.css";

const movements = getMovementsInTimelineOrder(evolutionDataset);
const transitions: readonly EvolutionTransition[] = [...evolutionDataset.transitions]
  .sort((a, b) => a.period.start - b.period.start);
const movementsById: ReadonlyMap<string, EvolutionMovement> = new Map(
  movements.map((movement) => [movement.id, movement]),
);
const stylesById = new Map(normalizedResearchStyles.map((style) => [style.id, style]));
const relationshipEdges = collectStyleRelationships(normalizedResearchStyles);
const sourceLookup = createSourceLookup(evolutionDataset.sources);
const record: EvolutionRecord = {
  dataset: evolutionDataset,
  movements,
  transitions,
  movementsById,
  stylesById,
  lookup: sourceLookup,
};
const detailIds = getEvolutionDetailIds(record);

const spanStart = movements.length > 0 ? movements[0].period.start : 2000;
const spanEnd = movements.reduce(
  (latest, { period }) => Math.max(latest, period.end ?? period.start),
  spanStart,
);

/** Every disclosure on the page, for Expand all and printing. */
const DISCLOSURE_GROUP_ID = "evolution-research";

const questions: ReadonlyArray<{
  anchorId: string;
  icon: FontAwesomeIconName;
  question: string;
  count: string;
}> = [
  {
    anchorId: EVOLUTION_SECTION_IDS.timeline,
    icon: "timeline",
    question: "What changed",
    count: `${movements.length} movements`,
  },
  {
    anchorId: EVOLUTION_SECTION_IDS.transitions,
    icon: "route",
    question: "Why it changed",
    count: `${transitions.length} transitions`,
  },
  {
    anchorId: EVOLUTION_SECTION_IDS.relationshipMap,
    icon: "diagram-project",
    question: "What influenced it",
    count: `${relationshipEdges.length} relationships`,
  },
];

/** Movement starts stacked per year, for the decorative span in the hero. */
function getSpanDots() {
  const countByYear = new Map<number, number>();
  const range = Math.max(1, spanEnd - spanStart);

  return movements.map((movement) => {
    const year = movement.period.start;
    const stackIndex = countByYear.get(year) ?? 0;
    countByYear.set(year, stackIndex + 1);

    return {
      id: movement.id,
      left: `${((year - spanStart) / range) * 100}%`,
      stackIndex,
    };
  });
}

const spanDots = getSpanDots();
const spanTicks = Array.from(
  { length: Math.floor((spanEnd - spanStart) / 5) + 1 },
  (_, index) => spanStart + index * 5,
).map((year) => ({
  left: `${((year - spanStart) / Math.max(1, spanEnd - spanStart)) * 100}%`,
  year,
}));

/** Owns the location subscription so anchor changes do not re-render the page. */
function HashTargetSync() {
  useHashTarget();
  return null;
}

/**
 * Removes a `?detail=` value the page does not have, keeping the fragment and
 * the history state, and leaves the marker the notice reads.
 */
function useCanonicalDetail() {
  const { hash, pathname, search, state } = useLocation();
  const navigate = useNavigate();
  const value = new URLSearchParams(search).get(DETAIL_PARAM);

  useEffect(() => {
    if (parseDetailParam(value, detailIds) !== "invalid") return;
    navigate({ pathname, search: withDetailParam(search, null), hash }, { replace: true, state: markDetailRemoved(state) });
  }, [hash, navigate, pathname, search, state, value]);
}

export default function EvolutionPage() {
  const pageRef = useRef<HTMLDivElement>(null);
  const controls = useDetailParam(detailIds);
  const view = getEvolutionDetailView(record, controls.current, controls);

  useCanonicalDetail();
  useDocumentTitle("Evolution");

  // Anchors land below the real sticky chrome: the header wraps onto two rows on
  // phones, and the section bar sticks under it at every width.
  usePublishedHeight(pageRef, ":scope > .site-header", "--evo-header-height", { pinnedOnly: true });
  usePublishedHeight(pageRef, ".evo-section-nav", "--evo-section-nav-height");
  useEvolutionMotion(pageRef);

  return (
    <div className="site-page evo-page" ref={pageRef}>
      <SiteHeader />
      <main className="evo-main" id="main">
        <header className="evo-hero">
          <div className="evo-hero-copy">
            <p className="evo-eyebrow" data-evo-intro="">
              <FontAwesomeIcon name="timeline" size={14} />
              Evolution
            </p>
            <h1 data-evo-intro="">Why interface styles changed.</h1>
            <p className="evo-lead" data-evo-intro="">
              {movements.length} movements from {spanStart} to {spanEnd}, the transitions between
              them, and how catalog styles relate.
            </p>
            <p className="evo-note" data-evo-intro="">
              <FontAwesomeIcon className="evo-note-icon" name="circle-info" size={16} />
              <span>
                Interpretation unless a source says otherwise; no style is ranked.{" "}
                <Link to={getMethodologyRoute(METHODOLOGY_SECTION_IDS.claimTypes)}>
                  How claim types work
                </Link>
              </span>
            </p>
          </div>

          <figure className="evo-hero-span" aria-hidden="true" data-evo-intro="">
            <figcaption>
              <span className="evo-hero-span-title">Movement starts, {spanStart} to {spanEnd}</span>
              <span className="evo-hero-span-note">One dot per movement; stacked dots share a year.</span>
            </figcaption>
            <div className="evo-hero-span-track">
              {spanTicks.map((tick) => (
                <span className="evo-hero-span-grid" key={tick.year} style={{ left: tick.left }} />
              ))}
              <span className="evo-hero-span-line" />
              {spanDots.map((dot) => (
                <span
                  className="evo-hero-span-dot"
                  key={dot.id}
                  style={{ bottom: `${12 + dot.stackIndex * 15}px`, left: dot.left }}
                />
              ))}
            </div>
            <div className="evo-hero-span-years">
              {spanTicks.map((tick) => (
                <span key={tick.year} style={{ left: tick.left }}>{tick.year}</span>
              ))}
            </div>
          </figure>

          <nav aria-label="Questions this page answers" className="evo-questions">
            {questions.map((item) => (
              <Link
                className="evo-question"
                data-evo-intro=""
                key={item.anchorId}
                to={getEvolutionRoute(item.anchorId)}
              >
                <span className="evo-question-icon" aria-hidden="true">
                  <FontAwesomeIcon name={item.icon} size={18} />
                </span>
                <span className="evo-question-text">
                  <span className="evo-question-title">{item.question}</span>
                  <span className="evo-visually-hidden">: </span>
                  <span className="evo-question-count">{item.count}</span>
                </span>
                <FontAwesomeIcon className="evo-question-arrow" name="arrow-right" size={14} />
              </Link>
            ))}
          </nav>

          {/* The section bar lists Taxonomy and Sources; the review status is shown here only. */}
          {evolutionDataset.review ? (
            <p className="evo-hero-meta" data-evo-intro="">
              <Link
                className="evo-hero-review"
                to={getMethodologyRoute(getContentStatusAnchorId(evolutionDataset.review.contentStatus))}
              >
                {describeReview(evolutionDataset.review)}
              </Link>
            </p>
          ) : null}
        </header>

        <EvolutionSectionNav groupId={DISCLOSURE_GROUP_ID} />
        {controls.wasRemoved ? <DetailNotice onDismiss={controls.dismissRemoved} place="page" /> : null}
        <DisclosureGroup id={DISCLOSURE_GROUP_ID}>
          <EvolutionTimeline controls={controls} record={record} styles={normalizedResearchStyles} />
          <TransitionStories controls={controls} record={record} />
          <RelationshipMap
            dataset={evolutionDataset}
            edges={relationshipEdges}
            styles={normalizedResearchStyles}
            stylesById={stylesById}
          />
          <TaxonomyGuide styles={normalizedResearchStyles} stylesById={stylesById} />
          <EvolutionSources controls={controls} record={record} />
        </DisclosureGroup>
        <DetailPanel controls={controls} view={view} />
        <HashTargetSync />
      </main>
    </div>
  );
}
