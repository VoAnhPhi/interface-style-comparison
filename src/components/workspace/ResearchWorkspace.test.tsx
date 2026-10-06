// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { APP_ROUTES } from "../../routing/routes";
import ResearchWorkspace from "./ResearchWorkspace";

/** Search the Explorer would rewrite: `ref` is not an Explorer filter. */
const NON_CANONICAL_SEARCH = "?classification=visual-aesthetic&ref=newsletter";

function CurrentLocation() {
  const { pathname, search } = useLocation();
  return <output aria-label="Current location">{`${pathname}${search}`}</output>;
}

function renderWorkspaceAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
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

  it("reads All 13 styles in the gallery and links every style when no filter is applied", () => {
    renderWorkspaceAt(APP_ROUTES.explorer);

    const gallery = screen.getByRole("region", { name: "Styles" });
    expect(within(gallery).getByRole("heading", { level: 1, name: "Styles" })).toBeTruthy();
    expect(within(gallery).getByText("All 13 styles")).toBeTruthy();
    expect(within(gallery).getAllByRole("link")).toHaveLength(13);
    expect(currentLocation()).toBe("/styles");
  });
});
