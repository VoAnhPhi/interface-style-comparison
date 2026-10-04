import { useRef } from "react";
import { Link } from "react-router";
import {
  EVOLUTION_SECTION_IDS,
  METHODOLOGY_SECTION_IDS,
  collectStyleRelationships,
  evolutionDataset,
  getMovementsInTimelineOrder,
  normalizedResearchStyles,
  type EvolutionMovement,
  type EvolutionTransition,
} from "../../domain/research";
import { getEvolutionRoute, getMethodologyRoute } from "../../routing/routes";
import { useDocumentTitle } from "../../routing/useDocumentTitle";
import { FontAwesomeIcon, type FontAwesomeIconName } from "../icons/FontAwesomeIcon";
import { SiteHeader } from "../SiteHeader";
import { usePublishedHeight } from "../usePublishedHeight";
import { EvolutionSectionNav } from "./EvolutionSectionNav";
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

const spanStart = movements.length > 0 ? movements[0].period.start : 2000;
const spanEnd = movements.reduce(
  (latest, { period }) => Math.max(latest, period.end ?? period.start),
  spanStart,
);

const questions: ReadonlyArray<{
  anchorId: string;
  icon: FontAwesomeIconName;
  question: string;
  answer: string;
}> = [
  {
    anchorId: EVOLUTION_SECTION_IDS.timeline,
    icon: "timeline",
    question: "What changed",
    answer: `A timeline of ${movements.length} movements, with periods, characteristics, and limits.`,
  },
  {
    anchorId: EVOLUTION_SECTION_IDS.transitions,
    icon: "route",
    question: "Why it changed",
    answer: `${transitions.length} transition stories, each with the drivers behind it.`,
  },
  {
    anchorId: EVOLUTION_SECTION_IDS.relationshipMap,
    icon: "diagram-project",
    question: "What influenced it",
    answer: `A map of ${relationshipEdges.length} relationships across ${normalizedResearchStyles.length} catalog styles.`,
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

export default function EvolutionPage() {
  const pageRef = useRef<HTMLDivElement>(null);

  useDocumentTitle("Evolution");

  // Anchors land below the real sticky chrome: the header wraps onto two rows on
  // phones, and the section bar is hidden (0px) on wide screens.
  usePublishedHeight(pageRef, ":scope > .site-header", "--evo-header-height");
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
            <h1 data-evo-intro="">Why interface styles changed, not only when.</h1>
            <p className="evo-lead" data-evo-intro="">
              Styles do not simply replace one another. They emerge, react, adapt, and revive as
              devices, tools, and expectations shift. This page follows {movements.length} movements
              from the early 2000s to {spanEnd}, the transitions between them, and the
              relationships recorded on each catalog style.
            </p>
            <aside className="evo-note" data-evo-intro="">
              <FontAwesomeIcon className="evo-note-icon" name="circle-info" size={18} />
              <p>
                <strong>History here is interpretation unless a source says otherwise.</strong>{" "}
                Every movement and transition shows its claim type and evidence strength and links
                to its sources. No style is ranked as better than another.{" "}
                <Link to={getMethodologyRoute(METHODOLOGY_SECTION_IDS.claimTypes)}>
                  How claim types work
                </Link>
              </p>
            </aside>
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
                  <span className="evo-question-answer">{item.answer}</span>
                </span>
                <FontAwesomeIcon className="evo-question-arrow" name="arrow-right" size={14} />
              </Link>
            ))}
          </nav>

          <p className="evo-hero-meta" data-evo-intro="">
            <span>Also on this page:</span>
            <Link to={getEvolutionRoute(EVOLUTION_SECTION_IDS.taxonomy)}>Taxonomy guide</Link>
            <Link to={getEvolutionRoute(EVOLUTION_SECTION_IDS.sources)}>
              {evolutionDataset.sources.length} sources
            </Link>
            {evolutionDataset.review ? (
              <span className="evo-hero-review">{describeReview(evolutionDataset.review)}</span>
            ) : null}
          </p>
        </header>

        <EvolutionSectionNav />
        <EvolutionTimeline
          dataset={evolutionDataset}
          lookup={sourceLookup}
          movements={movements}
          styles={normalizedResearchStyles}
          stylesById={stylesById}
        />
        <TransitionStories
          lookup={sourceLookup}
          movementsById={movementsById}
          transitions={transitions}
        />
        <RelationshipMap
          dataset={evolutionDataset}
          edges={relationshipEdges}
          styles={normalizedResearchStyles}
          stylesById={stylesById}
        />
        <TaxonomyGuide styles={normalizedResearchStyles} stylesById={stylesById} />
        <EvolutionSources review={evolutionDataset.review} sources={evolutionDataset.sources} />
        <HashTargetSync />
      </main>
    </div>
  );
}
