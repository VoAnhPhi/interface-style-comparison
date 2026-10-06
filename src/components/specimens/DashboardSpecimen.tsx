import { useId, type FormEvent } from "react";
import { CANONICAL_SCENARIOS, type SharedScenario } from "../../domain/research";
import { FontAwesomeIcon } from "../icons/FontAwesomeIcon";
import {
  DASHBOARD_DATE_RANGE_OPTIONS,
  DASHBOARD_DEFAULT_DATE_RANGE,
  DASHBOARD_SPECIMEN_TRANSACTIONS,
  SPECIMEN_STATUS_PRESENTATION,
} from "./dashboardSpecimenData";
import "../../styles/specimens.css";

export type DashboardSpecimenProps = {
  /** Catalog style id that selects the visual treatment. */
  styleId: string;
  /** Accessible name of the specimen region, e.g. "Modern SaaS dashboard specimen". */
  label: string;
  /** Heading level of the specimen title; its section titles use the next level. Defaults to 3. */
  headingLevel?: 3 | 4;
  /**
   * Id of a note the host renders once for several specimens. The controls
   * are described by it, and the specimen leaves out its own copy.
   */
  noteId?: string;
};

/** Describes every specimen control: the data is fixed and the controls only show styling. */
export const DASHBOARD_SPECIMEN_NOTE = "Fixed specimen data. Controls show interaction styling only.";

function getDashboardScenario(): SharedScenario {
  const scenario = CANONICAL_SCENARIOS.find(({ id }) => id === "dashboard");

  if (!scenario) {
    throw new Error("The canonical dashboard scenario is missing from CANONICAL_SCENARIOS.");
  }

  return scenario;
}

const dashboardScenario = getDashboardScenario();

function preventSubmit(event: FormEvent<HTMLFormElement>) {
  event.preventDefault();
}

/**
 * Same-context Dashboard specimen (S3-CMP-004). Every style renders the same
 * canonical dashboard scenario: the same heading, goal, KPI content,
 * transaction rows, actions, order, and semantic structure. `styleId` only
 * selects a visual treatment in `src/styles/specimens.css` (typography,
 * color, surfaces, borders, radius, shadow, density, decoration, and subtle
 * motion).
 *
 * Semantic mapping: the scenario's `main` is represented by the root
 * `<article>`, because a page may contain only one `<main>` and a Compare
 * view renders two or three specimens side by side. The scenario's `header`,
 * `form`, `section`, `dl`, and `table` are rendered as-is inside it.
 *
 * The controls are harmless demo controls: they are labelled and focusable,
 * never submit, never trap focus, and never change the shared data.
 */
export function DashboardSpecimen({ styleId, label, headingLevel = 3, noteId: sharedNoteId }: DashboardSpecimenProps) {
  const TitleTag = headingLevel === 4 ? "h4" : "h3";
  const SectionTag = headingLevel === 4 ? "h5" : "h4";
  const baseId = useId();
  const dateRangeId = `${baseId}-date-range`;
  const noteId = sharedNoteId ?? `${baseId}-note`;
  const activityTitleId = `${baseId}-activity`;

  return (
    <article aria-label={label} className="dash-specimen" data-style={styleId}>
      <div className="dash-specimen-frame">
        <header className="dash-specimen-header">
          <div className="dash-specimen-heading">
            <TitleTag className="dash-specimen-title">
              <span className="dash-specimen-sr">{label}: </span>
              <span className="dash-specimen-title-text">{dashboardScenario.name}</span>
            </TitleTag>
            <p className="dash-specimen-goal">{dashboardScenario.userGoal}</p>
          </div>

          <form className="dash-specimen-controls" onSubmit={preventSubmit}>
            <div className="dash-specimen-field">
              <label htmlFor={dateRangeId}>Date range</label>
              <div className="dash-specimen-select-wrap">
                <select
                  aria-describedby={noteId}
                  className="dash-specimen-select"
                  defaultValue={DASHBOARD_DEFAULT_DATE_RANGE}
                  id={dateRangeId}
                >
                  {DASHBOARD_DATE_RANGE_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <FontAwesomeIcon className="dash-specimen-select-icon" name="chevron-down" size={14} />
              </div>
            </div>
            <button aria-describedby={noteId} className="dash-specimen-button is-secondary" type="button">
              <FontAwesomeIcon name="sliders" size={15} />
              <span>Filters</span>
            </button>
          </form>
        </header>

        <section className="dash-specimen-section dash-specimen-summary">
          <SectionTag className="dash-specimen-section-title">Key performance indicators</SectionTag>
          <dl className="dash-specimen-kpis">
            {dashboardScenario.content.map((item) => (
              <div className="dash-specimen-kpi" data-kpi={item.id} key={item.id}>
                <dt>{item.label}</dt>
                <dd>{item.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="dash-specimen-section dash-specimen-activity">
          <div className="dash-specimen-section-head">
            <SectionTag className="dash-specimen-section-title" id={activityTitleId}>
              Transaction activity
            </SectionTag>
            <button aria-describedby={noteId} className="dash-specimen-button is-primary" type="button">
              <FontAwesomeIcon name="magnifying-glass-chart" size={15} />
              <span>Inspect transactions</span>
            </button>
          </div>

          <div className="dash-specimen-table-wrap">
            {/*
              Explicit table roles keep the table semantics when narrow
              containers restyle rows as stacked blocks.
            */}
            <table aria-labelledby={activityTitleId} className="dash-specimen-table" role="table">
              <thead role="rowgroup">
                <tr role="row">
                  <th role="columnheader" scope="col">Transaction</th>
                  <th role="columnheader" scope="col">Customer</th>
                  <th className="is-numeric" role="columnheader" scope="col">Amount</th>
                  <th role="columnheader" scope="col">Status</th>
                  <th role="columnheader" scope="col">Date</th>
                </tr>
              </thead>
              <tbody role="rowgroup">
                {DASHBOARD_SPECIMEN_TRANSACTIONS.map((transaction) => {
                  const status = SPECIMEN_STATUS_PRESENTATION[transaction.status];

                  return (
                    <tr data-status={transaction.status} key={transaction.id} role="row">
                      <th className="dash-specimen-cell-id" role="rowheader" scope="row">
                        {transaction.id}
                      </th>
                      <td className="dash-specimen-cell-customer" role="cell">
                        {transaction.customer}
                      </td>
                      <td className="dash-specimen-cell-amount is-numeric" role="cell">
                        {transaction.amount}
                      </td>
                      <td className="dash-specimen-cell-status" role="cell">
                        <span className="dash-specimen-status" data-status={transaction.status}>
                          <FontAwesomeIcon name={status.icon} size={13} />
                          <span>{status.label}</span>
                        </span>
                      </td>
                      <td className="dash-specimen-cell-date" role="cell">
                        <time dateTime={transaction.date}>{transaction.dateLabel}</time>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {sharedNoteId ? null : (
          <p className="dash-specimen-note" id={noteId}>
            {DASHBOARD_SPECIMEN_NOTE}
          </p>
        )}
      </div>
    </article>
  );
}
