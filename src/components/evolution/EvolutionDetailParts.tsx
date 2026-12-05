import { Link } from "react-router";
import {
  getSourceTypeAnchorId,
  getTransitionsForMovement,
  SOURCE_TYPE_LABELS,
  type DetailKind,
  type EvolutionDataset,
  type EvolutionMovement,
  type EvolutionTransition,
  type ResearchSource,
  type ResearchStyle,
} from "../../domain/research";
import { getMethodologyRoute } from "../../routing/routes";
import { FontAwesomeIcon } from "../icons/FontAwesomeIcon";
import { DetailLink } from "../research/detail/DetailPanel";
import type { DetailControls } from "../research/detail/useDetailParam";
import { AttributionPills, InterpretationNote } from "./Attribution";
import { TRANSITION_KIND_DETAILS } from "./labels";
import { formatIsoDate, getSourceTitle, type SourceLookup } from "./sources";
import { StyleChips } from "./StyleChips";
import { YearText } from "./YearText";

/** Everything the Evolution page holds, as the detail views read it. */
export type EvolutionRecord = {
  dataset: EvolutionDataset;
  movements: readonly EvolutionMovement[];
  transitions: readonly EvolutionTransition[];
  movementsById: ReadonlyMap<string, EvolutionMovement>;
  stylesById: ReadonlyMap<string, ResearchStyle>;
  lookup: SourceLookup;
};

export type EvolutionKind = Extract<DetailKind, "movement" | "transition" | "source">;

/** The movements of a transition, each a link that switches the panel to it. */
function MovementNames({
  controls,
  ids,
  record,
}: {
  controls: DetailControls;
  ids: readonly string[];
  record: EvolutionRecord;
}) {
  const movements = ids
    .map((id) => record.movementsById.get(id))
    .filter((movement): movement is EvolutionMovement => movement !== undefined);

  return movements.map((movement, index) => (
    <span key={movement.id}>
      {index > 0 ? (index === movements.length - 1 ? " and " : ", ") : null}
      <DetailLink className="evo-route-link" controls={controls} detail={{ kind: "movement", id: movement.id }}>
        {movement.name}
      </DetailLink>
    </span>
  ));
}

function TransitionList({
  controls,
  label,
  transitions,
}: {
  controls: DetailControls;
  label: string;
  transitions: readonly EvolutionTransition[];
}) {
  if (transitions.length === 0) return null;

  return (
    <div className="evo-movement-links">
      <h4>{label}</h4>
      <ul>
        {transitions.map((transition) => (
          <li key={transition.id}>
            <DetailLink controls={controls} detail={{ kind: "transition", id: transition.id }}>
              {transition.name}
            </DetailLink>
            <span className="evo-movement-link-kind">{TRANSITION_KIND_DETAILS[transition.kind].label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** A movement's full record: period, catalog styles, impact, context, characteristics, limitations, transitions, attribution. */
export function MovementDetail({
  controls,
  movement,
  record,
}: {
  controls: DetailControls;
  movement: EvolutionMovement;
  record: EvolutionRecord;
}) {
  const { incoming, outgoing } = getTransitionsForMovement(record.dataset, movement.id);

  return (
    <div className="detail-record evo-detail">
      <p className="evo-movement-period">
        <span className="evo-mono"><YearText text={movement.period.label} /></span>
        {movement.period.approximate ? <span className="evo-badge">Approximate period</span> : null}
      </p>
      <StyleChips
        emptyText="Not represented by a catalog style yet."
        label="In the catalog"
        styleIds={movement.styleIds}
        stylesById={record.stylesById}
      />
      <p className="evo-movement-impact"><YearText text={movement.impact} /></p>
      <p className="evo-movement-context"><YearText text={movement.context} /></p>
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
      <TransitionList controls={controls} label="Grew out of" transitions={incoming} />
      <TransitionList controls={controls} label="Led to" transitions={outgoing} />
      <AttributionPills attribution={movement.attribution} controls={controls} lookup={record.lookup} />
      <InterpretationNote attribution={movement.attribution} />
    </div>
  );
}

/** A transition's full record: its kind, period, route, drivers, explanation, and attribution. */
export function TransitionDetail({
  controls,
  record,
  transition,
}: {
  controls: DetailControls;
  record: EvolutionRecord;
  transition: EvolutionTransition;
}) {
  const kind = TRANSITION_KIND_DETAILS[transition.kind];

  return (
    <div className="detail-record evo-detail">
      <p className="evo-transition-meta">
        <span className="evo-kind-badge" data-kind={transition.kind}>
          <FontAwesomeIcon name={kind.icon} size={13} />
          {kind.label}
        </span>
        <span className="evo-mono">
          <YearText text={transition.period.label} />
          {transition.period.approximate ? " (approx.)" : ""}
        </span>
      </p>
      <p className="evo-transition-route">
        From <MovementNames controls={controls} ids={transition.fromMovementIds} record={record} /> to{" "}
        <MovementNames controls={controls} ids={transition.toMovementIds} record={record} />
      </p>
      <div className="evo-transition-drivers">
        <h4>Drivers</h4>
        <ul>
          {transition.drivers.map((driver) => <li key={driver}><YearText text={driver} /></li>)}
        </ul>
      </div>
      <p className="evo-transition-explanation"><YearText text={transition.explanation} /></p>
      <AttributionPills attribution={transition.attribution} controls={controls} lookup={record.lookup} />
      <InterpretationNote attribution={transition.attribution} />
    </div>
  );
}

/** A source's full entry: where it is, who wrote it and when, notes, limitations, and when it was read. */
export function SourceDetail({ source }: { source: ResearchSource }) {
  const byline = [
    source.authors.length > 0 ? source.authors.join(", ") : undefined,
    source.publishedAt ? formatIsoDate(source.publishedAt) : undefined,
  ].filter(Boolean).join(" · ");

  return (
    <div className="detail-record evo-detail">
      <p className="evo-source-meta">
        <span>
          {[source.publisher, source.publishedAt?.slice(0, 4) ?? "Undated page"].filter(Boolean).join(" · ")}
        </span>
        <Link className="evo-source-type" to={getMethodologyRoute(getSourceTypeAnchorId(source.type))}>
          {SOURCE_TYPE_LABELS[source.type]}
        </Link>
      </p>
      {source.url ? (
        <a
          aria-label={`View source: ${source.title} (opens in a new tab)`}
          className="evo-source-open"
          href={source.url}
          rel="noreferrer"
          target="_blank"
        >
          View source
          <FontAwesomeIcon name="arrow-up-right-from-square" size={11} />
        </a>
      ) : null}
      {byline ? <p className="evo-source-byline">{byline}</p> : null}
      {source.notes ? <p className="evo-source-notes"><YearText text={source.notes} /></p> : null}
      {source.limitations.length > 0 ? (
        <p className="evo-source-limits">
          <span className="evo-source-limits-label">Limitations.</span>{" "}
          <YearText text={source.limitations.join(" ")} />
        </p>
      ) : null}
      {source.retrievedAt ? <p className="evo-source-retrieved">Retrieved {formatIsoDate(source.retrievedAt)}</p> : null}
    </div>
  );
}

/** Every item of a kind in order, each under its name: the read-all view and the folded record. */
export function EvolutionReadAll({
  controls,
  kind,
  record,
}: {
  controls: DetailControls;
  kind: EvolutionKind;
  record: EvolutionRecord;
}) {
  if (kind === "movement") {
    return record.movements.map((movement) => (
      <article className="detail-record-item" key={movement.id}>
        <h3>{movement.name}</h3>
        <MovementDetail controls={controls} movement={movement} record={record} />
      </article>
    ));
  }

  if (kind === "transition") {
    return record.transitions.map((transition) => (
      <article className="detail-record-item" key={transition.id}>
        <h3>{transition.name}</h3>
        <TransitionDetail controls={controls} record={record} transition={transition} />
      </article>
    ));
  }

  return record.dataset.sources.map((source, index) => (
    <article className="detail-record-item" key={source.id}>
      <h3>{getSourceTitle(source, index)}</h3>
      <SourceDetail source={source} />
    </article>
  ));
}
