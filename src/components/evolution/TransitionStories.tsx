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
import { DetailLink } from "../research/detail/DetailPanel";
import { Disclosure } from "../research/Disclosure";
import { ReadAllLink, ReadAllRecord } from "../research/detail/ReadAll";
import type { DetailControls } from "../research/detail/useDetailParam";
import { EvolutionReadAll, type EvolutionRecord } from "./EvolutionDetailParts";
import { requestScrollTriggerRefresh } from "./motion";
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

/**
 * One transition in a line: its kind, its name (which opens the story in the
 * detail panel), the movements it runs between, and when. The id stays on the
 * row, so `/evolution#<transition>` lands here.
 */
function TransitionRow({
  controls,
  movementsById,
  transition,
}: {
  controls: DetailControls;
  movementsById: ReadonlyMap<string, EvolutionMovement>;
  transition: EvolutionTransition;
}) {
  const kind = TRANSITION_KIND_DETAILS[transition.kind];
  const titleId = `${transition.id}-title`;

  return (
    <li
      aria-labelledby={titleId}
      className="evo-transition evo-anchor-target"
      data-in-page-target=""
      data-kind={transition.kind}
      id={transition.id}
      tabIndex={-1}
    >
      <p className="evo-transition-meta">
        <span className="evo-kind-badge" data-kind={transition.kind}>
          <FontAwesomeIcon name={kind.icon} size={13} />
          {kind.label}
        </span>
        <span className="evo-mono evo-transition-period">
          <YearText text={transition.period.label} />
          {transition.period.approximate ? " (approx.)" : ""}
        </span>
      </p>
      <h3 className="evo-transition-title" id={titleId}>
        <DetailLink controls={controls} detail={{ kind: "transition", id: transition.id }}>{transition.name}</DetailLink>
      </h3>
      <p className="evo-transition-route">
        <span className="evo-route-names">
          <MovementLinks movementIds={transition.fromMovementIds} movementsById={movementsById} />
        </span>
        <span className="evo-route-arrow" aria-hidden="true">
          <FontAwesomeIcon name="arrow-right" size={13} />
        </span>
        <span className="evo-visually-hidden"> to </span>
        <span className="evo-route-names">
          <MovementLinks movementIds={transition.toMovementIds} movementsById={movementsById} />
        </span>
      </p>
    </li>
  );
}

export function TransitionStories({
  controls,
  record,
}: {
  controls: DetailControls;
  record: EvolutionRecord;
}) {
  const { movementsById, transitions } = record;
  const kindsInUse = EVOLUTION_TRANSITION_KINDS.filter((kind) => (
    transitions.some((transition) => transition.kind === kind)
  ));

  return (
    <section
      aria-labelledby="evo-transitions-title"
      className="evo-section evo-anchor-target"
      data-in-page-target=""
      id={EVOLUTION_SECTION_IDS.transitions}
      tabIndex={-1}
    >
      <header className="evo-section-header" data-evo-reveal="">
        <p className="evo-section-index">02 · Why it changed</p>
        <h2 id="evo-transitions-title">Transition stories</h2>
        <p>
          Styles are rarely just replaced: each story names its drivers and one of{" "}
          {kindsInUse.length} kinds of change.
        </p>
      </header>
      <div className="evo-kind-legend" data-evo-reveal="">
        <ul className="evo-kind-legend-badges" aria-label="Kinds of transition">
          {kindsInUse.map((kind) => (
            <li key={kind}>
              <span className="evo-kind-badge" data-kind={kind}>
                <FontAwesomeIcon name={TRANSITION_KIND_DETAILS[kind].icon} size={13} />
                {TRANSITION_KIND_DETAILS[kind].label}
              </span>
            </li>
          ))}
        </ul>
        <Disclosure
          className="evo-disclosure evo-kind-legend-more"
          memoryKey="evolution:transition-kinds"
          onToggle={requestScrollTriggerRefresh}
          summary="What the kinds mean"
        >
          <dl className="evo-kind-definitions">
            {kindsInUse.map((kind) => (
              <div key={kind}>
                <dt>{TRANSITION_KIND_DETAILS[kind].label}</dt>
                <dd>{TRANSITION_KIND_DETAILS[kind].description}</dd>
              </div>
            ))}
          </dl>
        </Disclosure>
      </div>
      <ol className="evo-transition-list" aria-label="Transitions in order">
        {transitions.map((transition) => (
          <TransitionRow controls={controls} key={transition.id} movementsById={movementsById} transition={transition} />
        ))}
      </ol>
      <p className="read-all-row">
        <ReadAllLink controls={controls} kind="transition">Read all {transitions.length} transition stories</ReadAllLink>
      </p>
      <ReadAllRecord label="Transition stories">
        <EvolutionReadAll controls={controls} kind="transition" record={record} />
      </ReadAllRecord>
    </section>
  );
}
