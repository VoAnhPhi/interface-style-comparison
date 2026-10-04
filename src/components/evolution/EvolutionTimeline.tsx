import { useState, useSyncExternalStore, type CSSProperties } from "react";
import { Link } from "react-router";
import {
  EVOLUTION_SECTION_IDS,
  getTransitionsForMovement,
  type EvolutionDataset,
  type EvolutionMovement,
  type EvolutionTransition,
  type ResearchStyle,
} from "../../domain/research";
import { getEvolutionRoute, getStyleRoute } from "../../routing/routes";
import { AttributionMeta } from "./Attribution";
import { requestScrollTriggerRefresh } from "./motion";
import type { SourceLookup } from "./sources";
import { TRANSITION_KIND_DETAILS } from "./labels";
import { StyleChips } from "./StyleChips";
import { YearText } from "./YearText";

const TICK_STEP_YEARS = 5;
/** Matches the stylesheet breakpoint where the timeline collapses to one column. */
const COMPACT_QUERY = "(max-width: 899px)";

function subscribeToCompact(onChange: () => void) {
  const query = window.matchMedia(COMPACT_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function readCompact() {
  return window.matchMedia(COMPACT_QUERY).matches;
}

function readServerCompact() {
  return false;
}

/** Breaks a period label only between words, never inside "2000s-2013". */
function PeriodLabel({ label }: { label: string }) {
  const words = label.split(" ");

  return (
    <>
      {words.map((word, index) => (
        <span className="evo-nowrap" key={`${word}-${index}`}>
          {word}
          {index < words.length - 1 ? " " : null}
        </span>
      ))}
    </>
  );
}

type PeriodDomain = {
  start: number;
  /** Exclusive end year; ongoing periods run to the current year. */
  end: number;
  currentYear: number;
};

function getPeriodDomain(
  movements: readonly EvolutionMovement[],
  currentYear: number,
): PeriodDomain {
  const earliest = Math.min(...movements.map(({ period }) => period.start));
  const latest = Math.max(
    currentYear,
    ...movements.map(({ period }) => period.end ?? period.start),
  );

  return {
    start: Math.floor(earliest / TICK_STEP_YEARS) * TICK_STEP_YEARS,
    end: latest + 1,
    currentYear,
  };
}

function toPercent(value: number): string {
  return `${Math.round(value * 10000) / 100}%`;
}

function PeriodChart({ movements }: { movements: readonly EvolutionMovement[] }) {
  if (movements.length === 0) {
    return null;
  }

  const domain = getPeriodDomain(movements, new Date().getFullYear());
  const span = domain.end - domain.start;
  const ticks: number[] = [];

  for (let year = domain.start; year < domain.end; year += TICK_STEP_YEARS) {
    ticks.push(year);
  }

  const chartStyle = {
    "--evo-tick-size": toPercent(TICK_STEP_YEARS / span),
  } as CSSProperties;

  return (
    <figure className="evo-periods" style={chartStyle}>
      <figcaption className="evo-periods-caption">
        <span className="evo-periods-title">Periods at a glance</span>
        <span className="evo-periods-legend">
          <span className="evo-periods-key is-dated" aria-hidden="true" />
          Start dated by a source
          <span className="evo-periods-key is-approximate" aria-hidden="true" />
          Approximate
          <span className="evo-periods-key is-ongoing" aria-hidden="true" />
          Still active
        </span>
      </figcaption>
      <div className="evo-periods-axis" aria-hidden="true">
        <span className="evo-periods-axis-track">
          {ticks.map((year) => (
            <span
              className="evo-periods-tick"
              key={year}
              style={{ left: toPercent((year - domain.start) / span) }}
            >
              {year}
            </span>
          ))}
        </span>
      </div>
      <ol className="evo-periods-rows">
        {movements.map((movement) => {
          const { period } = movement;
          const isOngoing = period.end === undefined;
          const endExclusive = (period.end ?? domain.currentYear) + 1;
          const barStyle = {
            left: toPercent((period.start - domain.start) / span),
            width: toPercent((endExclusive - period.start) / span),
          };

          return (
            <li key={movement.id}>
              <Link className="evo-period-row" to={getEvolutionRoute(movement.id)}>
                <span className="evo-period-name">{movement.name}</span>
                <span className="evo-visually-hidden">, </span>
                <span className="evo-period-label">
                  {period.label}
                  {period.approximate ? <span className="evo-period-approx"> approx.</span> : null}
                </span>
                <span className="evo-period-track" aria-hidden="true">
                  <span
                    className={[
                      "evo-period-bar",
                      period.approximate ? "is-approximate" : "",
                      isOngoing ? "is-ongoing" : "",
                    ].filter(Boolean).join(" ")}
                    style={barStyle}
                  />
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </figure>
  );
}

function TransitionLinks({
  label,
  transitions,
}: {
  label: string;
  transitions: readonly EvolutionTransition[];
}) {
  if (transitions.length === 0) {
    return null;
  }

  return (
    <div className="evo-movement-links">
      <h4>{label}</h4>
      <ul>
        {transitions.map((transition) => (
          <li key={transition.id}>
            <Link to={getEvolutionRoute(transition.id)}>{transition.name}</Link>
            <span className="evo-movement-link-kind">
              {TRANSITION_KIND_DETAILS[transition.kind].label}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Characteristics and limitations. Small screens collapse them behind a
 * disclosure that a deep link to the movement opens; wider screens always show
 * them and hide the summary.
 */
function MovementDetails({
  isCompact,
  movement,
}: {
  isCompact: boolean;
  movement: EvolutionMovement;
}) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <details
      className="evo-movement-more"
      data-evo-open-on-target=""
      onToggle={(event) => {
        if (!isCompact) {
          return;
        }

        setIsOpen(event.currentTarget.open);
        requestScrollTriggerRefresh();
      }}
      open={!isCompact || isOpen}
    >
      <summary className="evo-movement-more-summary">Characteristics and limitations</summary>
      <div className="evo-movement-columns">
        <div className="evo-movement-list is-characteristics">
          <h4>Characteristics</h4>
          <ul>
            {movement.characteristics.map((item) => <li key={item}><YearText text={item} /></li>)}
          </ul>
        </div>
        <div className="evo-movement-list is-limitations">
          <h4>Limitations</h4>
          <ul>
            {movement.limitations.map((item) => <li key={item}><YearText text={item} /></li>)}
          </ul>
        </div>
      </div>
    </details>
  );
}

function MovementCard({
  dataset,
  isCompact,
  lookup,
  movement,
  stylesById,
}: {
  dataset: EvolutionDataset;
  isCompact: boolean;
  lookup: SourceLookup;
  movement: EvolutionMovement;
  stylesById: ReadonlyMap<string, ResearchStyle>;
}) {
  const titleId = `${movement.id}-title`;
  const { incoming, outgoing } = getTransitionsForMovement(dataset, movement.id);

  return (
    <article
      aria-labelledby={titleId}
      className="evo-movement evo-anchor-target"
      data-evo-reveal=""
      id={movement.id}
      tabIndex={-1}
    >
      <header className="evo-movement-header">
        <p className="evo-movement-period">
          <span className="evo-mono"><YearText text={movement.period.label} /></span>
          {movement.period.approximate ? <span className="evo-badge">Approximate period</span> : null}
        </p>
        <h3 className="evo-movement-title" id={titleId}>{movement.name}</h3>
        <div className="evo-movement-styles">
          <span className="evo-kicker">In the catalog</span>
          <StyleChips
            emptyText="Not represented by a catalog style yet."
            styleIds={movement.styleIds}
            stylesById={stylesById}
          />
        </div>
      </header>
      <p className="evo-movement-context"><YearText text={movement.context} /></p>
      <MovementDetails isCompact={isCompact} movement={movement} />
      <div className="evo-movement-impact">
        <h4>Impact</h4>
        <p><YearText text={movement.impact} /></p>
      </div>
      {incoming.length > 0 || outgoing.length > 0 ? (
        <div className="evo-movement-transitions">
          <TransitionLinks label="Grew out of" transitions={incoming} />
          <TransitionLinks label="Led to" transitions={outgoing} />
        </div>
      ) : null}
      <AttributionMeta attribution={movement.attribution} lookup={lookup} />
    </article>
  );
}

export function EvolutionTimeline({
  dataset,
  lookup,
  movements,
  styles,
  stylesById,
}: {
  dataset: EvolutionDataset;
  lookup: SourceLookup;
  movements: readonly EvolutionMovement[];
  styles: readonly ResearchStyle[];
  stylesById: ReadonlyMap<string, ResearchStyle>;
}) {
  const placedStyleIds = new Set(movements.flatMap(({ styleIds }) => styleIds));
  const unplacedStyles = styles.filter(({ id }) => !placedStyleIds.has(id));
  const isCompact = useSyncExternalStore(subscribeToCompact, readCompact, readServerCompact);

  return (
    <section
      aria-labelledby="evo-timeline-title"
      className="evo-section evo-anchor-target"
      id={EVOLUTION_SECTION_IDS.timeline}
      tabIndex={-1}
    >
      <header className="evo-section-header" data-evo-reveal="">
        <p className="evo-section-index">01 · What changed</p>
        <h2 id="evo-timeline-title">Timeline of movements</h2>
        <p>
          {movements.length} movements in order of first appearance. Each card says what the
          movement was, what it was good and bad at, and what it changed. Pale bars and
          "approximate" labels mark periods that no cited source dates.
        </p>
      </header>

      <PeriodChart movements={movements} />

      <div className="evo-timeline-wrap">
        <span className="evo-rail" aria-hidden="true">
          <span className="evo-rail-fill" />
        </span>
        <ol className="evo-timeline">
          {movements.map((movement) => (
            <li className="evo-timeline-item" key={movement.id}>
              <div className="evo-timeline-marker" aria-hidden="true">
                <span className="evo-timeline-year">
                  <PeriodLabel label={movement.period.label} />
                  {movement.period.approximate ? <small>approx.</small> : null}
                </span>
                <span className="evo-timeline-dot" />
              </div>
              <MovementCard
                dataset={dataset}
                isCompact={isCompact}
                lookup={lookup}
                movement={movement}
                stylesById={stylesById}
              />
            </li>
          ))}
        </ol>
      </div>

      {unplacedStyles.length > 0 ? (
        <aside className="evo-unplaced" data-evo-reveal="">
          <h3>Not yet placed on the timeline</h3>
          <p>
            No dated source has been reviewed for these catalog styles in this research pass, so
            they have no movement yet. Their dossiers still describe the style itself.
          </p>
          <ul className="evo-chips">
            {unplacedStyles.map((style) => (
              <li key={style.id}>
                <Link className="evo-chip" to={getStyleRoute(style.slug)}>{style.name}</Link>
              </li>
            ))}
          </ul>
        </aside>
      ) : null}
    </section>
  );
}
