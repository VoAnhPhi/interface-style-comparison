// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { normalizedResearchStyles } from "../../domain/research";
import { APP_ROUTES } from "../../routing/routes";
import ResearchWorkspace from "./ResearchWorkspace";

/** Search the Explorer would rewrite: `ref` is not an Explorer filter. */
const NON_CANONICAL_SEARCH = "?classification=visual-aesthetic&ref=newsletter";

function CurrentLocation() {
  const { hash, pathname, search, state } = useLocation();
  return (
    <>
      <output aria-label="Current location">{`${pathname}${search}`}</output>
      <output aria-label="Current fragment">{hash}</output>
      <output aria-label="Current history state">{JSON.stringify(state)}</output>
    </>
  );
}

function renderWorkspaceAt(path: string, state?: unknown) {
  return render(
    <MemoryRouter initialEntries={[{ pathname: new URL(path, "http://test").pathname, search: new URL(path, "http://test").search, hash: new URL(path, "http://test").hash, state }]}>
      <Routes>
        <Route element={<ResearchWorkspace />} path={APP_ROUTES.explorer} />
        <Route element={<ResearchWorkspace />} path={APP_ROUTES.styleDetail} />
      </Routes>
      <CurrentLocation />
    </MemoryRouter>,
  );
}

function currentLocation() {
  return screen.getByLabelText("Current location").textContent;
}

beforeEach(() => {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }));
  vi.stubGlobal("scrollTo", vi.fn());
  Object.defineProperty(Element.prototype, "scrollTo", { configurable: true, value: vi.fn() });
  Object.defineProperty(Element.prototype, "scrollIntoView", { configurable: true, value: vi.fn() });
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  Reflect.deleteProperty(Element.prototype, "scrollTo");
  Reflect.deleteProperty(Element.prototype, "scrollIntoView");
});

describe("ResearchWorkspace routes", () => {
  it("renders Not Found for an unknown style slug and keeps the query string as typed", () => {
    renderWorkspaceAt(`/styles/not-a-style${NON_CANONICAL_SEARCH}`);

    expect(screen.getByRole("heading", { level: 1, name: "This research path does not exist." })).toBeTruthy();
    expect(screen.getByText(`/styles/not-a-style${NON_CANONICAL_SEARCH}`, { selector: "code" })).toBeTruthy();
    expect(currentLocation()).toBe(`/styles/not-a-style${NON_CANONICAL_SEARCH}`);
    expect(screen.queryByRole("complementary", { name: "Style catalog" })).toBeNull();
    expect(screen.getAllByRole("main")).toHaveLength(1);
    expect(document.title).toBe("Not found - Interface Style Research");
  });

  it("canonicalizes the same query string on a known style slug", () => {
    renderWorkspaceAt(`/styles/glassmorphism${NON_CANONICAL_SEARCH}`);

    expect(screen.getByRole("heading", { level: 1, name: "Glassmorphism" })).toBeTruthy();
    expect(currentLocation()).toBe("/styles/glassmorphism?classification=visual-aesthetic");
  });

  it("keeps a valid detail, the fragment, and the history state when it canonicalizes a dossier search", () => {
    // A fragment with no target on the page: only its survival is under test, not the landing.
    renderWorkspaceAt("/styles/glassmorphism?ref=newsletter&detail=dna:density#shared-note", { detailPushed: true });

    expect(currentLocation()).toBe("/styles/glassmorphism?detail=dna:density");
    expect(screen.getByLabelText("Current fragment").textContent).toBe("#shared-note");
    expect(JSON.parse(screen.getByLabelText("Current history state").textContent ?? "null")).toEqual({ detailPushed: true });
  });

  it("removes a detail the dossier does not have and says so without repeating it", () => {
    renderWorkspaceAt("/styles/glassmorphism?detail=fit:<script>");

    expect(currentLocation()).toBe("/styles/glassmorphism");
    const notice = screen.getByText(/does not have/).closest("[role='status']");
    expect(notice).toBeTruthy();
    expect(notice?.textContent).not.toContain("script");
  });

  it("reads the catalog count in the gallery and links every style when no filter is applied", () => {
    renderWorkspaceAt(APP_ROUTES.explorer);

    // Base styles and design languages (ADR 0012): the 13 base records plus IBM Carbon and Apple HIG so far.
    const count = normalizedResearchStyles.length;
    expect(count).toBe(15);
    const gallery = screen.getByRole("region", { name: "Styles" });
    expect(within(gallery).getByRole("heading", { level: 1, name: "Styles" })).toBeTruthy();
    expect(within(gallery).getByText(`All ${count} styles`)).toBeTruthy();
    expect(within(gallery).getAllByRole("link")).toHaveLength(count);
    const languageCards = within(gallery).getAllByText("Design language", { selector: ".style-card-kind" })
      .map((badge) => badge.closest("a")?.querySelector(".style-card-name")?.textContent);
    expect(languageCards).toEqual(["Material / Fluent-like", "IBM Carbon", "Apple HIG / Liquid Glass"]);
    expect(currentLocation()).toBe("/styles");
  });
});
