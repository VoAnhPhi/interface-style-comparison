import { useId } from "react";
import {
  CANONICAL_SCENARIOS,
  type CompareStyleOverview,
} from "../../domain/research";
import { FontAwesomeIcon } from "../icons/FontAwesomeIcon";
import { Disclosure } from "../research/Disclosure";
import { DASHBOARD_SPECIMEN_NOTE, DashboardSpecimen } from "../specimens/DashboardSpecimen";
import { formatStyleName } from "./compareLabels";
import { CompareSectionHeading } from "./CompareSectionHeading";

function joinWithAnd(items: readonly string[]): string {
  if (items.length <= 2) return items.join(" and ");
  return `${items.slice(0, -1).join(", ")}, and ${items[items.length - 1]}`;
}

const dashboardScenario = CANONICAL_SCENARIOS.find(({ id }) => id === "dashboard");

export function CompareSpecimens({ styles }: { styles: readonly CompareStyleOverview[] }) {
  const noteId = useId();
  const content = dashboardScenario
    ? joinWithAnd(dashboardScenario.content.map(({ label }) => label))
    : "the same metrics";
  const actions = dashboardScenario
    ? joinWithAnd(dashboardScenario.requiredActions.map((action) => action.toLowerCase()))
    : "the same actions";

  return (
    <section aria-labelledby="cmp-specimens-title" className="cmp-section" id="same-context">
      <CompareSectionHeading
        description="Same data and tasks; only the treatment changes."
        id="cmp-specimens-title"
        kicker="Same context"
        title="Same dashboard, different treatment"
      />
      <p aria-hidden="true" className="cmp-scroll-hint">
        <FontAwesomeIcon name="arrow-right" size={13} />
        Scroll sideways to see each specimen
      </p>
      <div className="cmp-specimen-row" data-count={styles.length}>
        {styles.map((style) => (
          <figure className="cmp-specimen" key={style.id}>
            <figcaption>{formatStyleName(style.name)}</figcaption>
            <DashboardSpecimen label={`${style.name} dashboard specimen`} noteId={noteId} styleId={style.id} />
          </figure>
        ))}
      </div>
      {/* One note for the whole row: every specimen's controls are described by it. */}
      <p className="cmp-footnote" id={noteId}>{DASHBOARD_SPECIMEN_NOTE}</p>
      <Disclosure
        className="cmp-disclosure"
        memoryKey="compare:specimen-scenario"
        summary={(
          <>
            <FontAwesomeIcon name="table-columns" size={15} />
            What every specimen shares
          </>
        )}
      >
        <p>
          Every specimen renders the same {dashboardScenario?.name.toLowerCase() ?? "dashboard"}: content, data, and
          tasks are identical ({content}; {actions}).
        </p>
        <p>These specimens show implementation choices, not official style definitions.</p>
      </Disclosure>
    </section>
  );
}
