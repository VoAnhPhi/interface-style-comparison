import { Fragment } from "react";
import { Link } from "react-router";
import {
  EVOLUTION_SECTION_IDS,
  EVOLUTION_TRANSITION_KINDS,
  type EvolutionMovement,
  type EvolutionTransition,
} from "../../domain/research";
import { getEvolutionRoute } from "../../routing/routes";
import { FontAwesomeIcon } from "../icons/FontAwesomeIcon";
import { AttributionMeta } from "./Attribution";
import type { SourceLookup } from "./sources";
import { TRANSITION_KIND_DETAILS } from "./labels";
import { YearText } from "./YearText";

function MovementLinks({
  movementIds,
  movementsById,
}: {
  movementIds: readonly string[];
  movementsById: ReadonlyMap<string, EvolutionMovement>;
}) {
  const movements = movementIds
    .map((id) => movementsById.get(id))
    .filter((movement): movement is EvolutionMovement => movement !== undefined);

  return (
    <>
      {movements.map((movement, index) => (
        <Fragment key={movement.id}>
          {index > 0 ? (index === movements.length - 1 ? " and " : ", ") : null}
          <Link className="evo-route-link" to={getEvolutionRoute(movement.id)}>
            {movement.name}
          </Link>
        </Fragment>
      ))}
    </>
  );
}

function TransitionCard({
  lookup,
  movementsById,
  transition,
}: {
  lookup: SourceLookup;
  movementsById: ReadonlyMap<string, EvolutionMovement>;
  transition: EvolutionTransition;
}) {
  const kind = TRANSITION_KIND_DETAILS[transition.kind];
  const titleId = `${transition.id}-title`;

  return (
    <article
      aria-labelledby={titleId}
      className="evo-transition evo-anchor-target"
      data-evo-reveal=""
      data-kind={transition.kind}
      id={transition.id}
      tabIndex={-1}
    >
      <header className="evo-transition-header">
        <p className="evo-kind-badge" data-kind={transition.kind}>
          <FontAwesomeIcon name={kind.icon} size={13} />
          {kind.label}
        </p>
        <p className="evo-mono evo-transition-period">
          <YearText text={transition.period.label} />
          {transition.period.approximate ? " (approx.)" : ""}
        </p>
      </header>
      <h3 className="evo-transition-title" id={titleId}>{transition.name}</h3>
      <p className="evo-transition-route">
        <span className="evo-route-step">
          <span className="evo-route-label">From</span>{" "}
          <span className="evo-route-names">
            <MovementLinks movementIds={transition.fromMovementIds} movementsById={movementsById} />
          </span>
        </span>
        <span className="evo-route-arrow" aria-hidden="true">
          <FontAwesomeIcon name="arrow-right" size={14} />
        </span>
        <span className="evo-route-step">
          <span className="evo-route-label">to</span>{" "}
          <span className="evo-route-names">
            <MovementLinks movementIds={transition.toMovementIds} movementsById={movementsById} />
          </span>
        </span>
      </p>
      <div className="evo-transition-drivers">
        <h4>Why it changed</h4>
        <ul>
          {transition.drivers.map((driver) => <li key={driver}><YearText text={driver} /></li>)}
        </ul>
      </div>
      <p className="evo-transition-explanation"><YearText text={transition.explanation} /></p>
      <AttributionMeta attribution={transition.attribution} lookup={lookup} />
    </article>
  );
}

export function TransitionStories({
  lookup,
  movementsById,
  transitions,
}: {
  lookup: SourceLookup;
  movementsById: ReadonlyMap<string, EvolutionMovement>;
  transitions: readonly EvolutionTransition[];
}) {
  const kindsInUse = EVOLUTION_TRANSITION_KINDS.filter((kind) => (
    transitions.some((transition) => transition.kind === kind)
  ));

  return (
    <section
      aria-labelledby="evo-transitions-title"
      className="evo-section evo-anchor-target"
      id={EVOLUTION_SECTION_IDS.transitions}
      tabIndex={-1}
    >
      <header className="evo-section-header" data-evo-reveal="">
        <p className="evo-section-index">02 · Why it changed</p>
        <h2 id="evo-transitions-title">Transition stories</h2>
        <p>
          A style is rarely just replaced. Each story names the drivers behind a change and
          labels it as one of {kindsInUse.length} kinds of transition, so cause, reaction, and
          influence stay separate.
        </p>
      </header>
      <ul className="evo-kind-legend" aria-label="Kinds of transition">
        {kindsInUse.map((kind) => (
          <li key={kind}>
            <span className="evo-kind-badge" data-kind={kind}>
              <FontAwesomeIcon name={TRANSITION_KIND_DETAILS[kind].icon} size={13} />
              {TRANSITION_KIND_DETAILS[kind].label}
            </span>
            <span>{TRANSITION_KIND_DETAILS[kind].description}</span>
          </li>
        ))}
      </ul>
      <div className="evo-transition-grid">
        {transitions.map((transition) => (
          <TransitionCard
            key={transition.id}
            lookup={lookup}
            movementsById={movementsById}
            transition={transition}
          />
        ))}
      </div>
    </section>
  );
}
