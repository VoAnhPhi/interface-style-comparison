// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { StrictMode, useRef, type RefObject } from "react";
import { Link, MemoryRouter, Route, Routes, useNavigate } from "react-router";
import { afterEach, beforeEach, describe, expect, it, onTestFinished, vi } from "vitest";

type HashTargetHook = (rootRef: RefObject<HTMLElement | null>) => void;

/**
 * The hook remembers in module state whether a landing already rendered in
 * this document, so every test starts from a freshly loaded module.
 */
async function loadHashTargetHook(): Promise<HashTargetHook> {
  vi.resetModules();
  const { useLandingHashTarget } = await import("./useLandingHashTarget");
  return useLandingHashTarget;
}

function Landing({ useHashTarget }: { useHashTarget: HashTargetHook }) {
  const rootRef = useRef<HTMLDivElement>(null);
  useHashTarget(rootRef);

  return (
    <div ref={rootRef}>
      <section id="directions">Directions</section>
      <section id="compare">Compare</section>
      <Link to="/styles">Explore Styles</Link>
    </div>
  );
}

function Explorer() {
  return <Link to="/#compare">Compare teaser</Link>;
}

function HistoryButtons() {
  const navigate = useNavigate();

  return (
    <>
      <button onClick={() => navigate(-1)} type="button">Back</button>
      <button onClick={() => navigate(1)} type="button">Forward</button>
    </>
  );
}

function renderApp(useHashTarget: HashTargetHook, initialEntries: string[], { strict = false } = {}) {
  const app = (
    <MemoryRouter initialEntries={initialEntries}>
      <Routes>
        <Route element={<Landing useHashTarget={useHashTarget} />} path="/" />
        <Route element={<Explorer />} path="/styles" />
      </Routes>
      <HistoryButtons />
    </MemoryRouter>
  );

  return render(strict ? <StrictMode>{app}</StrictMode> : app);
}

const scrollIntoView = vi.fn<(this: Element, options?: ScrollIntoViewOptions | boolean) => void>();

function scrolledElementIds() {
  return scrollIntoView.mock.contexts.map((element) => element.id);
}

/** Web fonts that are still loading; `finishLoading` resolves `document.fonts.ready`. */
function stubLoadingFonts() {
  let resolveReady: () => void = () => undefined;
  const ready = new Promise<void>((resolve) => {
    resolveReady = resolve;
  });
  Object.defineProperty(document, "fonts", { configurable: true, value: { status: "loading", ready } });

  return { finishLoading: () => act(async () => resolveReady()) };
}

function useFakeClock() {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "requestAnimationFrame", "cancelAnimationFrame"] });
}

function advance(milliseconds: number) {
  act(() => {
    vi.advanceTimersByTime(milliseconds);
  });
}

beforeEach(() => {
  Object.defineProperty(Element.prototype, "scrollIntoView", { configurable: true, value: scrollIntoView });
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
  scrollIntoView.mockReset();
  Reflect.deleteProperty(Element.prototype, "scrollIntoView");
  Reflect.deleteProperty(document, "fonts");
});

describe("useLandingHashTarget", () => {
  it("scrolls the fragment target into view when a link opens the landing", async () => {
    const useHashTarget = await loadHashTargetHook();
    renderApp(useHashTarget, ["/styles"]);
    expect(scrollIntoView).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("link", { name: "Compare teaser" }));

    expect(scrolledElementIds()).toEqual(["compare"]);
    expect(scrollIntoView).toHaveBeenCalledWith({ block: "start", behavior: "instant" });
  });

  it("scrolls the fragment target into view on the document's own load", async () => {
    const useHashTarget = await loadHashTargetHook();

    renderApp(useHashTarget, ["/#directions"]);

    expect(scrolledElementIds()).toEqual(["directions"]);
  });

  it("does not scroll when back or forward returns to the landing inside the app", async () => {
    const useHashTarget = await loadHashTargetHook();
    renderApp(useHashTarget, ["/styles"]);
    fireEvent.click(screen.getByRole("link", { name: "Compare teaser" }));
    expect(scrollIntoView).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    fireEvent.click(screen.getByRole("button", { name: "Forward" }));
    expect(screen.getByText("Compare")).toBeTruthy();
    expect(scrollIntoView).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("link", { name: "Explore Styles" }));
    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    expect(screen.getByText("Compare")).toBeTruthy();
    expect(scrollIntoView).toHaveBeenCalledTimes(1);
  });

  it("does not scroll when the document itself was restored by back or forward", async () => {
    vi.spyOn(performance, "getEntriesByType").mockReturnValue([
      { type: "back_forward" } as unknown as PerformanceEntry,
    ]);
    const useHashTarget = await loadHashTargetHook();

    renderApp(useHashTarget, ["/#compare"]);

    expect(screen.getByText("Compare")).toBeTruthy();
    expect(scrollIntoView).not.toHaveBeenCalled();
  });

  it("ignores a fragment that names an element outside the landing", async () => {
    const outside = document.body.appendChild(document.createElement("section"));
    outside.id = "outside";
    onTestFinished(() => outside.remove());
    const useHashTarget = await loadHashTargetHook();

    renderApp(useHashTarget, ["/#outside"]);

    expect(scrollIntoView).not.toHaveBeenCalled();
  });

  it("waits for web fonts before landing on the fragment, then lands once", async () => {
    useFakeClock();
    const fonts = stubLoadingFonts();
    const useHashTarget = await loadHashTargetHook();

    renderApp(useHashTarget, ["/#compare"]);
    expect(scrollIntoView).not.toHaveBeenCalled();

    await fonts.finishLoading();
    advance(100);
    expect(scrolledElementIds()).toEqual(["compare"]);

    advance(2_000);
    expect(scrollIntoView).toHaveBeenCalledTimes(1);
  });

  it("lands after one second when web fonts are still loading", async () => {
    useFakeClock();
    stubLoadingFonts();
    const useHashTarget = await loadHashTargetHook();

    renderApp(useHashTarget, ["/#compare"]);
    advance(999);
    expect(scrollIntoView).not.toHaveBeenCalled();

    advance(1);
    expect(scrolledElementIds()).toEqual(["compare"]);
  });

  it("still lands once on the document's own load when StrictMode replays the effect", async () => {
    useFakeClock();
    const fonts = stubLoadingFonts();
    const useHashTarget = await loadHashTargetHook();

    renderApp(useHashTarget, ["/#compare"], { strict: true });
    await fonts.finishLoading();
    advance(2_000);

    expect(scrolledElementIds()).toEqual(["compare"]);
  });

  it.each(["wheel", "touchstart", "keydown", "pointerdown"])(
    "cancels the pending landing when the reader takes over with %s",
    async (type) => {
      useFakeClock();
      const fonts = stubLoadingFonts();
      const useHashTarget = await loadHashTargetHook();
      renderApp(useHashTarget, ["/#compare"]);

      window.dispatchEvent(new Event(type));
      await fonts.finishLoading();
      advance(2_000);

      expect(scrollIntoView).not.toHaveBeenCalled();
    },
  );
});
