import { Component, lazy, Suspense, type ReactNode } from "react";
import { Link } from "react-router";
import {
  CANONICAL_SCENARIOS,
  serializeCompareQuery,
  type ResearchStyle,
  type ScenarioId,
  type SharedScenario,
} from "../../../domain/research";
import { getCompareRoute } from "../../../routing/routes";
import { Disclosure } from "../../research/Disclosure";

// The live specimen carries its own stylesheet; load it only when a dossier renders it.
const DashboardSpecimen = lazy(() =>
  import("../../specimens/DashboardSpecimen").then((module) => ({ default: module.DashboardSpecimen })),
);

/** A specimen that fails to load must not take the dossier down with it. */
class SpecimenBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;

    return (
      <div className="normalized-live-specimen-loading" role="status">
        The specimen could not load.{" "}
        <button className="normalized-inline-button" onClick={() => this.setState({ failed: false })} type="button">
          Try again
        </button>
      </div>
    );
  }
}

function isDefined<Value>(value: Value | undefined): value is Value {
  return value !== undefined;
}

function getCanonicalScenarios(researchStyle: ResearchStyle): SharedScenario[] {
  return researchStyle.scenarioIds
    .map((scenarioId: ScenarioId) => CANONICAL_SCENARIOS.find(({ id }) => id === scenarioId))
    .filter(isDefined);
}

function ScenarioRow({ researchStyle, scenario }: { researchStyle: ResearchStyle; scenario: SharedScenario }) {
  return (
    <Disclosure
      className="dossier-row"
      memoryKey={`${researchStyle.id}:same-context:${scenario.id}`}
      summary={
        <span className="dossier-row-title">
          <span className="dossier-row-label">{scenario.name}</span>
          <span className="dossier-row-note">{scenario.userGoal}</span>
        </span>
      }
    >
      <div className="dossier-scenario-columns">
        <div>
          <span className="normalized-card-kicker">Same content</span>
          <ul className="normalized-list">
            {scenario.content.map((item) => (
              <li key={item.id}><strong>{item.label}</strong> {item.value}</li>
            ))}
          </ul>
        </div>
        <div>
          <span className="normalized-card-kicker">Required actions</span>
          <ul className="normalized-list">
            {scenario.requiredActions.map((action) => <li key={action}>{action}</li>)}
          </ul>
        </div>
        <div>
          <span className="normalized-card-kicker">Task flow</span>
          <ol className="normalized-list normalized-list-numbered">
            {scenario.taskFlow.map((step) => <li key={step}>{step}</li>)}
          </ol>
        </div>
      </div>
      <div className="dossier-scenario-structure">
        <span>Information structure: {scenario.informationStructure.join(" → ")}</span>
        <span>Semantics: {scenario.semanticStructure.join(" · ")}</span>
        <span>Scenario id: <code>{scenario.id}</code></span>
      </div>
    </Disclosure>
  );
}

/** The live dashboard first, as the visual proof; the shared scenarios behind it open on demand. */
export function DossierSpecimens({ researchStyle }: { researchStyle: ResearchStyle }) {
  const scenarios = getCanonicalScenarios(researchStyle);

  return (
    <>
      <figure className="normalized-live-specimen">
        <SpecimenBoundary>
          <Suspense fallback={<div className="normalized-live-specimen-loading" role="status">Loading specimen...</div>}>
            <DashboardSpecimen
              headingLevel={4}
              label={`${researchStyle.name} dashboard specimen`}
              styleId={researchStyle.id}
            />
          </Suspense>
        </SpecimenBoundary>
        <figcaption>The dashboard scenario in {researchStyle.name}, with the same content Compare uses for every style.</figcaption>
      </figure>
      <div className="dossier-rows">
        {scenarios.map((scenario) => (
          <ScenarioRow key={scenario.id} researchStyle={researchStyle} scenario={scenario} />
        ))}
      </div>
      <Link
        className="normalized-related-cta normalized-section-cta"
        to={getCompareRoute(serializeCompareQuery({ styles: [researchStyle.id], context: "general" }))}
      >
        Compare this dashboard across styles <span aria-hidden="true">→</span>
      </Link>
    </>
  );
}
