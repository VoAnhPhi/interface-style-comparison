// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { designStyles } from "../../../data/designStyles";
import { ClaymorphismDossier } from "./ClaymorphismDossier";

const claymorphism = designStyles.find(({ id }) => id === "claymorphism");

function renderDossier() {
  if (!claymorphism) {
    throw new Error("The catalog has no claymorphism style.");
  }

  return render(
    <ClaymorphismDossier
      renderTab={(className) => <div className={className}>Reference sections</div>}
      style={claymorphism}
    />,
  );
}

/** The single tab panel, checked against the tab that should label it. */
function expectPanelLabelledBy(tabName: "Explore" | "Progress") {
  const panels = screen.getAllByRole("tabpanel");
  const activeTab = screen.getByRole("tab", { name: tabName });

  expect(panels).toHaveLength(1);
  expect(panels[0].tagName).toBe("DIV");
  expect(activeTab.getAttribute("aria-selected")).toBe("true");
  expect(panels[0].getAttribute("aria-labelledby")).toBe(activeTab.id);
  expect(panels[0].id).toBe(activeTab.getAttribute("aria-controls"));
  expect(screen.getByRole("tabpanel", { name: tabName })).toBe(panels[0]);
}

afterEach(() => {
  cleanup();
});

describe("ClaymorphismDossier", () => {
  it("renders no main element of its own in either tab state, leaving the page its single main", () => {
    const { container } = renderDossier();
    expect(container.querySelector("main")).toBeNull();
    expect(screen.queryByRole("main")).toBeNull();

    fireEvent.click(screen.getByRole("tab", { name: "Progress" }));
    expect(container.querySelector("main")).toBeNull();
    expect(screen.queryByRole("main")).toBeNull();
  });

  it("renders the Explore state in a div tab panel labelled by the Explore tab", () => {
    renderDossier();

    expectPanelLabelledBy("Explore");
    expect(screen.getByRole("tab", { name: "Progress" }).getAttribute("aria-selected")).toBe("false");
    expect(screen.getByRole("heading", { name: "Find your next spark" })).toBeTruthy();
  });

  it("renders the Progress state in a div tab panel labelled by the Progress tab", () => {
    renderDossier();

    fireEvent.click(screen.getByRole("tab", { name: "Progress" }));

    expectPanelLabelledBy("Progress");
    expect(screen.getByRole("tab", { name: "Explore" }).getAttribute("aria-selected")).toBe("false");
    expect(screen.getByRole("heading", { name: "Your learning path" })).toBeTruthy();
    expect(screen.queryByRole("heading", { name: "Find your next spark" })).toBeNull();
  });

  it("keeps the panel labelled by its tab when the featured path button opens Progress and Explore returns", () => {
    renderDossier();

    fireEvent.click(screen.getByRole("button", { name: /View learning path/ }));
    expectPanelLabelledBy("Progress");

    fireEvent.click(screen.getByRole("tab", { name: "Explore" }));
    expectPanelLabelledBy("Explore");
  });
});
