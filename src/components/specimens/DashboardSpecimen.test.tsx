// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";

import { CANONICAL_SCENARIOS, normalizedResearchStyles } from "../../domain/research";
import { FontAwesomeIcon, type FontAwesomeIconName } from "../icons/FontAwesomeIcon";
import { DashboardSpecimen } from "./DashboardSpecimen";
import {
  DASHBOARD_DATE_RANGE_OPTIONS,
  DASHBOARD_DEFAULT_DATE_RANGE,
  DASHBOARD_SPECIMEN_STYLE_IDS,
  DASHBOARD_SPECIMEN_TRANSACTIONS,
  SPECIMEN_STATUS_PRESENTATION,
  type SpecimenTransactionStatus,
} from "./dashboardSpecimenData";

/** Attributes whose value is a list of element ids. */
const ID_REFERENCE_ATTRIBUTES = [
  "for",
  "headers",
  "aria-activedescendant",
  "aria-controls",
  "aria-describedby",
  "aria-details",
  "aria-errormessage",
  "aria-flowto",
  "aria-labelledby",
  "aria-owns",
];

const SPECIMEN_NOTE = "Fixed specimen data. Controls show interaction styling only.";

function getDashboardScenario() {
  const scenario = CANONICAL_SCENARIOS.find(({ id }) => id === "dashboard");

  if (!scenario) {
    throw new Error("The canonical dashboard scenario is missing.");
  }

  return scenario;
}

const dashboardScenario = getDashboardScenario();

function replaceEvery(text: string, search: string, replacement: string): string {
  return text.split(search).join(replacement);
}

/**
 * Replaces what may legitimately differ between treatments: the style id hook,
 * the caller's label (the region name and the screen-reader title prefix), and
 * the per-instance ids from useId. Ids are renamed in order of first use, so
 * the wiring between ids and their references is still compared.
 */
function normalizeSpecimenMarkup(markup: string, styleId: string, label: string): string {
  const template = document.createElement("template");
  const generatedIds = new Map<string, string>();
  const canonicalId = (id: string) => {
    if (!generatedIds.has(id)) {
      generatedIds.set(id, `generated-id-${generatedIds.size + 1}`);
    }

    return generatedIds.get(id);
  };

  template.innerHTML = markup;

  for (const element of template.content.querySelectorAll("*")) {
    for (const { name, value } of [...element.attributes]) {
      const normalized = name === "id" || ID_REFERENCE_ATTRIBUTES.includes(name)
        ? value.split(/\s+/).filter(Boolean).map(canonicalId).join(" ")
        : replaceEvery(replaceEvery(value, label, "{label}"), styleId, "{style}");

      if (normalized !== value) {
        element.setAttribute(name, normalized);
      }
    }
  }

  const walker = document.createTreeWalker(template.content, NodeFilter.SHOW_TEXT);

  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    node.textContent = replaceEvery(node.textContent ?? "", label, "{label}");
  }

  return template.innerHTML;
}

function iconMarkup(name: FontAwesomeIconName): string | undefined {
  const template = document.createElement("template");
  template.innerHTML = renderToStaticMarkup(<FontAwesomeIcon name={name} />);
  return template.content.querySelector("svg")?.outerHTML;
}

function renderSpecimen(label: string, styleId: string) {
  render(<DashboardSpecimen label={label} styleId={styleId} />);
  return within(screen.getByRole("article", { name: label }));
}

afterEach(() => {
  cleanup();
});

describe("DashboardSpecimen same-context contract", () => {
  it("renders identical markup for every catalog style once style hooks, labels, and generated ids are normalized", () => {
    const rendered = normalizedResearchStyles.map(({ id, name }) => {
      const label = `${name} dashboard specimen`;
      const markup = renderToStaticMarkup(<DashboardSpecimen label={label} styleId={id} />);

      return { id, markup, normalized: normalizeSpecimenMarkup(markup, id, label) };
    });
    const [{ normalized: baseline }] = rendered;

    expect(baseline).toContain(dashboardScenario.name);

    for (const { id, markup, normalized } of rendered) {
      expect(markup).toContain(`data-style="${id}"`);
      expect(normalized, id).toBe(baseline);
    }
  });

  it("takes its title, goal, and KPI pairs from the canonical dashboard scenario", () => {
    const label = "Modern SaaS dashboard specimen";
    const specimen = renderSpecimen(label, "modern-saas");
    const kpis = [...screen.getByRole("article").querySelectorAll("dl > div")].map((group) => [
      group.querySelector("dt")?.textContent,
      group.querySelector("dd")?.textContent,
    ]);

    expect(specimen.getByRole("heading", { level: 3 }).textContent).toBe(`${label}: ${dashboardScenario.name}`);
    expect(specimen.getByText(dashboardScenario.userGoal).tagName).toBe("P");
    expect(kpis).toEqual(dashboardScenario.content.map((item) => [item.label, item.value]));
  });

  it("names its sections after steps of the scenario's information structure, in order", () => {
    const specimen = renderSpecimen("Minimal Clean dashboard specimen", "minimal-clean");
    const sectionTitles = specimen.getAllByRole("heading", { level: 4 }).map(({ textContent }) => textContent);

    expect(sectionTitles).toEqual(["Key performance indicators", "Transaction activity"]);
    expect(dashboardScenario.informationStructure.filter((step) => sectionTitles.includes(step)))
      .toEqual(sectionTitles);
  });

  it("offers a labelled control for each of the scenario's required actions", () => {
    const specimen = renderSpecimen("Enterprise Admin dashboard specimen", "enterprise-admin");
    const dateRange = specimen.getByRole<HTMLSelectElement>("combobox", { name: "Date range" });
    const controlsByAction = {
      "Change date range": dateRange,
      "Inspect transactions": specimen.getByRole("button", { name: "Inspect transactions" }),
    };

    expect(Object.keys(controlsByAction)).toEqual([...dashboardScenario.requiredActions]);
    expect(within(dateRange).getAllByRole("option").map(({ textContent }) => textContent))
      .toEqual(DASHBOARD_DATE_RANGE_OPTIONS.map(({ label }) => label));
    expect(dateRange.value).toBe(DASHBOARD_DEFAULT_DATE_RANGE);
  });

  it("renders the frozen transactions unchanged and in their stored order", () => {
    expect(Object.isFrozen(DASHBOARD_SPECIMEN_TRANSACTIONS)).toBe(true);
    expect(DASHBOARD_SPECIMEN_TRANSACTIONS.every((transaction) => Object.isFrozen(transaction))).toBe(true);

    const specimen = renderSpecimen("Glassmorphism dashboard specimen", "glassmorphism");
    const table = specimen.getByRole("table", { name: "Transaction activity" });
    const rows = [...table.querySelectorAll("tbody tr")].map((row) => ({
      cells: [...row.querySelectorAll("th, td")].map(({ textContent }) => textContent),
      date: row.querySelector("time")?.getAttribute("datetime"),
    }));

    expect(rows).toEqual(DASHBOARD_SPECIMEN_TRANSACTIONS.map((transaction) => ({
      cells: [
        transaction.id,
        transaction.customer,
        transaction.amount,
        SPECIMEN_STATUS_PRESENTATION[transaction.status].label,
        transaction.dateLabel,
      ],
      date: transaction.date,
    })));
  });

  it("gives two specimens in one tree unique ids and ARIA references that resolve inside their own specimen", () => {
    const { container } = render(
      <>
        <DashboardSpecimen label="Flat Design dashboard specimen" styleId="flat-design" />
        <DashboardSpecimen label="Skeuomorphism dashboard specimen" styleId="skeuomorphism" />
      </>,
    );
    const specimens = screen.getAllByRole("article");
    const ids = [...container.querySelectorAll("[id]")].map(({ id }) => id);
    const references = [...container.querySelectorAll("*")].flatMap((element) => (
      ID_REFERENCE_ATTRIBUTES.flatMap((name) => (
        (element.getAttribute(name) ?? "").split(/\s+/).filter(Boolean).map((id) => ({ element, id, name }))
      ))
    ));

    expect(specimens).toHaveLength(2);
    expect(new Set(ids).size).toBe(ids.length);
    expect(references.length).toBeGreaterThan(0);

    for (const specimen of specimens) {
      expect(specimen.querySelector("[id]")).not.toBeNull();
    }

    for (const { element, id, name } of references) {
      const target = document.getElementById(id);

      expect(target, `${name}="${id}"`).not.toBeNull();
      expect(target?.closest("article"), `${name}="${id}"`).toBe(element.closest("article"));
    }

    for (const specimen of specimens.map((article) => within(article))) {
      specimen.getByRole("table", { name: "Transaction activity" });
      specimen.getByRole("combobox", { name: "Date range", description: SPECIMEN_NOTE });
      specimen.getByRole("button", { name: "Filters", description: SPECIMEN_NOTE });
      specimen.getByRole("button", { name: "Inspect transactions", description: SPECIMEN_NOTE });
    }
  });

  it("gives every catalog style its own treatment keyed by data-style, and no other id", () => {
    const catalogIds = normalizedResearchStyles.map(({ id }) => id).sort();
    const stylesheet = readFileSync(
      resolve(dirname(fileURLToPath(import.meta.url)), "../../styles/specimens.css"),
      "utf8",
    );
    const treatedIds = new Set([...stylesheet.matchAll(/\[data-style="([^"]+)"\]/g)].map(([, id]) => id));

    expect([...DASHBOARD_SPECIMEN_STYLE_IDS].sort()).toEqual(catalogIds);
    expect([...treatedIds].sort()).toEqual(catalogIds);
  });

  it("maps each transaction status to its own icon and text label", () => {
    const statuses = Object.keys(SPECIMEN_STATUS_PRESENTATION) as SpecimenTransactionStatus[];
    const labels = statuses.map((status) => SPECIMEN_STATUS_PRESENTATION[status].label);
    const icons = statuses.map((status) => iconMarkup(SPECIMEN_STATUS_PRESENTATION[status].icon));

    expect(labels.every((label) => label.trim().length > 0)).toBe(true);
    expect(icons.every((icon) => icon !== undefined)).toBe(true);
    expect(new Set(labels).size).toBe(statuses.length);
    expect(new Set(icons).size).toBe(statuses.length);

    const specimen = renderSpecimen("Neumorphism dashboard specimen", "neumorphism");
    const table = specimen.getByRole("table", { name: "Transaction activity" });
    const statusColumn = within(table).getAllByRole("columnheader")
      .map(({ textContent }) => textContent)
      .indexOf("Status");
    const rows = [...table.querySelectorAll("tbody tr")];

    expect(statusColumn).toBeGreaterThanOrEqual(0);
    expect(rows).toHaveLength(DASHBOARD_SPECIMEN_TRANSACTIONS.length);

    DASHBOARD_SPECIMEN_TRANSACTIONS.forEach((transaction, index) => {
      const presentation = SPECIMEN_STATUS_PRESENTATION[transaction.status];
      const cell = rows[index].children[statusColumn];

      expect(cell.textContent, transaction.id).toBe(presentation.label);
      expect(cell.querySelector("svg")?.outerHTML, transaction.id).toBe(iconMarkup(presentation.icon));
    });
  });
});
