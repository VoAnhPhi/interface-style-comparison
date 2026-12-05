import type { CSSProperties } from "react";
import { Link } from "react-router";
import {
  EVOLUTION_SECTION_IDS,
  type EvolutionMovement,
  type ResearchStyle,
} from "../../domain/research";
import { getStyleRoute } from "../../routing/routes";
import { DetailLink } from "../research/detail/DetailPanel";
import { ReadAllLink, ReadAllRecord } from "../research/detail/ReadAll";
import type { DetailControls } from "../research/detail/useDetailParam";
import { EvolutionReadAll, type EvolutionRecord } from "./EvolutionDetailParts";

const TICK_STEP_YEARS = 5;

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

function PeriodChart({ controls, movements }: { controls: DetailControls; movements: readonly EvolutionMovement[] }) {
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

          // The row is the movement on the page: its id is the anchor `/evolution#<movement>`
          // lands on, and the row opens the movement's story in the detail panel.
          return (
            <li
              className="evo-period-item evo-anchor-target"
              data-in-page-target=""
              id={movement.id}
              key={movement.id}
              tabIndex={-1}
            >
              <DetailLink className="evo-period-row" controls={controls} detail={{ kind: "movement", id: movement.id }}>
                <span className="evo-period-name" id={`${movement.id}-title`}>{movement.name}</span>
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
              </DetailLink>
            </li>
          );
        })}
      </ol>
    </figure>
  );
}

export function EvolutionTimeline({
  controls,
  record,
  styles,
}: {
  controls: DetailControls;
  record: EvolutionRecord;
  styles: readonly ResearchStyle[];
}) {
  const { movements } = record;
  const placedStyleIds = new Set(movements.flatMap(({ styleIds }) => styleIds));
  const unplacedStyles = styles.filter(({ id }) => !placedStyleIds.has(id));

  return (
    <section
      aria-labelledby="evo-timeline-title"
      className="evo-section evo-anchor-target"
      data-in-page-target=""
      id={EVOLUTION_SECTION_IDS.timeline}
      tabIndex={-1}
    >
      <header className="evo-section-header" data-evo-reveal="">
        <p className="evo-section-index">01 · What changed</p>
        <h2 id="evo-timeline-title">Timeline of movements</h2>
        <p>
          {movements.length} movements in order of first appearance, each with what it changed.
          Pale bars mark periods no source dates.
        </p>
      </header>

      <PeriodChart controls={controls} movements={movements} />

      <p className="read-all-row">
        <ReadAllLink controls={controls} kind="movement">Read all {movements.length} movement stories</ReadAllLink>
      </p>
      <ReadAllRecord label="Movement stories">
        <EvolutionReadAll controls={controls} kind="movement" record={record} />
      </ReadAllRecord>

      {unplacedStyles.length > 0 ? (
        <aside className="evo-unplaced" data-evo-reveal="">
          <h3>Not yet placed on the timeline</h3>
          <p>No dated source reviewed yet; their dossiers still describe each style.</p>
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
