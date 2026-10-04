// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { RouteErrorBoundary } from "./RouteErrorBoundary";

const CHUNK_ERROR = "Failed to fetch dynamically imported module: https://example.test/assets/ComparePage-1a2b3c.js";
const START = new Date("2026-10-04T09:00:00.000Z");

function Failing({ message }: { message: string }): never {
  throw new Error(message);
}

function RoutePage({ name }: { name: string }) {
  return <p>{name} page</p>;
}

let reload: ReturnType<typeof vi.fn>;

beforeEach(() => {
  reload = vi.fn();
  vi.stubGlobal("location", { ...window.location, reload });
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(START);
  window.sessionStorage.clear();
  // React and the boundary report every caught render error through console.error.
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  window.sessionStorage.clear();
});

/** Mounts a fresh boundary, as a full page load after a reload would. */
function loadRouteThatFails(message = CHUNK_ERROR) {
  cleanup();
  render(
    <RouteErrorBoundary resetKey="/compare">
      <Failing message={message} />
    </RouteErrorBoundary>,
  );
}

describe("RouteErrorBoundary", () => {
  it("renders the route while nothing fails", () => {
    render(
      <RouteErrorBoundary resetKey="/styles">
        <RoutePage name="Styles" />
      </RouteErrorBoundary>,
    );

    expect(screen.getByText("Styles page")).toBeTruthy();
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("shows a recoverable error screen for an ordinary render error without reloading", () => {
    loadRouteThatFails("Cannot read properties of undefined (reading 'levels')");

    const alert = screen.getByRole("alert");
    expect(screen.getByRole("heading", { level: 1, name: "This research view could not load." })).toBeTruthy();
    expect(alert.textContent).toContain("Something went wrong while showing this page.");
    expect(screen.getByRole("link", { name: "Go to the start page" }).getAttribute("href")).toBe("/");
    expect(screen.getAllByRole("main")).toHaveLength(1);
    expect(reload).not.toHaveBeenCalled();
  });

  it("reloads the page from the error screen's reload button", () => {
    loadRouteThatFails("Unexpected render failure");

    fireEvent.click(screen.getByRole("button", { name: "Reload page" }));

    expect(reload).toHaveBeenCalledTimes(1);
  });

  it.each([
    ["Chromium", "Failed to fetch dynamically imported module: /assets/EvolutionPage-9f8e.js"],
    ["Safari", "Importing a module script failed."],
    ["Firefox", "error loading dynamically imported module: /assets/MethodologyPage-77aa.js"],
    ["Vite CSS preload", "Unable to preload CSS for /assets/compare-3c4d.css"],
  ])("reloads once for a %s chunk-load failure", (_browser, message) => {
    loadRouteThatFails(message);

    expect(reload).toHaveBeenCalledTimes(1);
  });

  it("shows the error screen instead of reloading again when the chunk fails again within 30 seconds", () => {
    loadRouteThatFails();
    expect(reload).toHaveBeenCalledTimes(1);

    vi.setSystemTime(START.getTime() + 29_999);
    loadRouteThatFails();

    expect(reload).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("alert").textContent).toContain(
      "Part of the app could not be downloaded. Check the connection and try again.",
    );
  });

  it("reloads again once the 30-second window has passed", () => {
    loadRouteThatFails();
    vi.setSystemTime(START.getTime() + 30_000);
    loadRouteThatFails();

    expect(reload).toHaveBeenCalledTimes(2);
  });

  it("keeps the reload window in session storage, where it survives the reload itself", () => {
    loadRouteThatFails();
    expect(window.sessionStorage.length).toBe(1);

    window.sessionStorage.clear();
    loadRouteThatFails();

    expect(reload).toHaveBeenCalledTimes(2);
  });

  it("does not reload when session storage is unavailable, so a blocked store cannot cause a reload loop", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new DOMException("The operation is insecure.", "SecurityError");
    });

    loadRouteThatFails();

    expect(reload).not.toHaveBeenCalled();
    expect(screen.getByRole("alert").textContent).toContain("Part of the app could not be downloaded.");
  });

  it("clears the error and renders the next route when the reset key changes", () => {
    const { rerender } = render(
      <RouteErrorBoundary resetKey="/compare">
        <Failing message="Unexpected render failure" />
      </RouteErrorBoundary>,
    );
    expect(screen.getByRole("alert")).toBeTruthy();

    rerender(
      <RouteErrorBoundary resetKey="/compare">
        <RoutePage name="Compare" />
      </RouteErrorBoundary>,
    );
    expect(screen.getByRole("alert")).toBeTruthy();
    expect(screen.queryByText("Compare page")).toBeNull();

    rerender(
      <RouteErrorBoundary resetKey="/evolution">
        <RoutePage name="Evolution" />
      </RouteErrorBoundary>,
    );
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.getByText("Evolution page")).toBeTruthy();
  });
});
