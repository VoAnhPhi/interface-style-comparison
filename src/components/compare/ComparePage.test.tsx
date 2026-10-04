// @vitest-environment jsdom
import { useEffect, type ComponentType } from "react";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  MemoryRouter,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useNavigationType,
  type InitialEntry,
  type Location as RouterLocation,
  type NavigateFunction,
  type NavigationType,
} from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi, type Mock } from "vitest";
import ComparePage from "./ComparePage";

type RouterView = {
  location: RouterLocation;
  navigationType: NavigationType;
  navigate: NavigateFunction;
};

type ScrollIntoView = (this: Element, options?: boolean | ScrollIntoViewOptions) => void;

const NOTICE_TITLE = "This comparison link was adjusted.";
const LIMIT_EXPLANATION = "Remove a style to compare another.";
const SOFT_HYPHEN = String.fromCharCode(0xad);
const INVALID_SLUG_ITEM = "\"not-a-style\" is not a style in this catalog, so it was removed.";

const SECTIONS = [
  { label: "At a glance", id: "at-a-glance", heading: "At a glance" },
  { label: "Same context", id: "same-context", heading: "Same dashboard, different treatment" },
  { label: "Criteria", id: "criteria", heading: "Criteria matrix" },
  { label: "Visual DNA", id: "visual-dna", heading: "Visual DNA comparison" },
  { label: "Decision summary", id: "decision-summary", heading: "Guidance from general characteristics" },
] as const;

let scrollIntoView: Mock<ScrollIntoView>;
let prefersReducedMotion = false;
const originalScrollIntoView = Object.getOwnPropertyDescriptor(Element.prototype, "scrollIntoView");

class ResizeObserverStub {
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
}

beforeEach(() => {
  prefersReducedMotion = false;
  scrollIntoView = vi.fn<ScrollIntoView>();
  Object.defineProperty(Element.prototype, "scrollIntoView", {
    configurable: true,
    value: scrollIntoView,
    writable: true,
  });
  vi.stubGlobal("ResizeObserver", ResizeObserverStub);
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: prefersReducedMotion && query === "(prefers-reduced-motion: reduce)",
    media: query,
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(() => false),
  }));
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();

  if (originalScrollIntoView) {
    Object.defineProperty(Element.prototype, "scrollIntoView", originalScrollIntoView);
  } else {
    Reflect.deleteProperty(Element.prototype, "scrollIntoView");
  }
});

/** Reports the router state after every render; it sits outside the routes so it survives route changes. */
function RouterSpy({ onRender }: { onRender: (view: RouterView) => void }) {
  const location = useLocation();
  const navigationType = useNavigationType();
  const navigate = useNavigate();

  useEffect(() => {
    onRender({ location, navigate, navigationType });
  });

  return null;
}

function renderCompare(
  initialEntries: InitialEntry[],
  { initialIndex, page: Page = ComparePage }: { initialIndex?: number; page?: ComponentType } = {},
) {
  const router = {} as RouterView;
  const user = userEvent.setup();

  render(
    <MemoryRouter initialEntries={initialEntries} initialIndex={initialIndex}>
      <Routes>
        <Route element={<Page />} path="/compare" />
        <Route element={<p>Another page</p>} path="*" />
      </Routes>
      <RouterSpy onRender={(view) => Object.assign(router, view)} />
    </MemoryRouter>,
  );

  return { router, user };
}

function currentUrl({ location }: RouterView): string {
  return `${location.pathname}${location.search}${location.hash}`;
}

function navigateTo(router: RouterView, to: string) {
  act(() => {
    router.navigate(to);
  });
}

function goBack(router: RouterView) {
  act(() => {
    router.navigate(-1);
  });
}

/** Display names carry soft hyphens and no-break spaces; compare them as plain text. */
function readable(text: string | null): string {
  return (text ?? "").split(SOFT_HYPHEN).join("").replace(/\s+/g, " ").trim();
}

/** A comparison section by the in-page id its section link targets. */
function getSection(id: string): HTMLElement {
  const section = document.getElementById(id);

  if (!section) throw new Error(`The page has no #${id} section.`);

  return section;
}

function getDirections(): HTMLElement {
  return screen.getByLabelText("Directions");
}

function getStyleToggle(styleName: string): HTMLButtonElement {
  const toggle = within(getDirections())
    .getByText(styleName, { normalizer: readable, selector: "button span" })
    .closest("button");

  if (!toggle) throw new Error(`${styleName} has no direction toggle.`);

  return toggle;
}

function removeLabel(styleName: string): string {
  return `Remove ${styleName} from the comparison`;
}

function getRemoveButton(styleName: string): HTMLButtonElement {
  return within(getSection("at-a-glance")).getByRole<HTMLButtonElement>("button", { name: removeLabel(styleName) });
}

function getContextSelect(): HTMLSelectElement {
  return screen.getByLabelText<HTMLSelectElement>("Evaluating for");
}

function queryNotice(): HTMLElement | null {
  return screen.queryByText(NOTICE_TITLE, { selector: "p" })?.closest<HTMLElement>("[role='status']") ?? null;
}

function getNoticeItems(): string[] {
  const notice = queryNotice();

  if (!notice) throw new Error("The link adjustment notice is not shown.");

  return within(notice).getAllByRole("listitem").map((item) => readable(item.textContent));
}

function getLinkTo(href: string): HTMLAnchorElement {
  const link = screen.getAllByRole<HTMLAnchorElement>("link").find((candidate) => candidate.getAttribute("href") === href);

  if (!link) throw new Error(`No link points to ${href}.`);

  return link;
}

/** Every dashboard specimen on the page, in order, as [accessible name, treatment]. */
function getSpecimens(): string[][] {
  return screen
    .queryAllByLabelText(/ dashboard specimen$/)
    .map((specimen) => [specimen.getAttribute("aria-label") ?? "", specimen.getAttribute("data-style") ?? ""]);
}

describe("ComparePage URL normalization", () => {
  it("replaces an invalid link with its canonical URL and names every change in a notice", () => {
    const { router } = renderCompare(
      [
        "/",
        "/compare?styles=modern-saas,not-a-style,MODERN-SAAS,,not-a-style,minimal-clean,enterprise-admin,glassmorphism"
          + "&context=Bogus",
      ],
      { initialIndex: 1 },
    );
    const items = [
      INVALID_SLUG_ITEM,
      "Modern SaaS was listed more than once; the repeat was removed.",
      "Glassmorphism was left out because Compare holds three directions.",
      "The context \"Bogus\" is not recognized, so General is used.",
    ];

    expect(currentUrl(router)).toBe("/compare?styles=modern-saas,minimal-clean,enterprise-admin");
    expect(router.navigationType).toBe("REPLACE");
    expect(router.location.state).toEqual({ compareAdjustments: items });
    expect(getNoticeItems()).toEqual(items);

    goBack(router);

    expect(currentUrl(router)).toBe("/");
    expect(screen.getByText("Another page")).toBeTruthy();
  });

  it("shortens a long rejected value in the notice", () => {
    renderCompare([`/compare?styles=${"x".repeat(50)}&context=${"y".repeat(45)}`]);

    expect(getNoticeItems()).toEqual([
      `"${"x".repeat(40)}..." is not a style in this catalog, so it was removed.`,
      `The context "${"y".repeat(40)}..." is not recognized, so General is used.`,
    ]);
  });

  it("leaves a canonical link and its history entry untouched", () => {
    const { router } = renderCompare(["/compare?styles=modern-saas&context=dashboard-admin"]);

    expect(currentUrl(router)).toBe("/compare?styles=modern-saas&context=dashboard-admin");
    expect(router.navigationType).toBe("POP");
    expect(queryNotice()).toBeNull();
  });

  it.each([
    { path: "/compare/", canonical: "/compare" },
    { path: "/Compare", canonical: "/compare" },
    { path: "/compare/?styles=modern-saas#criteria", canonical: "/compare?styles=modern-saas#criteria" },
    { path: "/compare?styles=modern-saas%2Cminimal-clean", canonical: "/compare?styles=modern-saas,minimal-clean" },
  ])("rewrites $path to $canonical without a notice", ({ path, canonical }) => {
    const { router } = renderCompare([path]);

    expect(currentUrl(router)).toBe(canonical);
    expect(router.navigationType).toBe("REPLACE");
    expect(router.location.state).toBeNull();
    expect(queryNotice()).toBeNull();
  });

  it("keeps an undismissed notice with the history entry it explains", async () => {
    const { router, user } = renderCompare(["/compare?styles=modern-saas,not-a-style"]);

    expect(getNoticeItems()).toEqual([INVALID_SLUG_ITEM]);

    await user.click(getStyleToggle("Modern SaaS"));

    expect(currentUrl(router)).toBe("/compare");
    expect(queryNotice()).toBeNull();

    goBack(router);

    expect(currentUrl(router)).toBe("/compare?styles=modern-saas");
    expect(getNoticeItems()).toEqual([INVALID_SLUG_ITEM]);
  });
});

describe("ComparePage history", () => {
  it("pushes a history entry for every selected and removed direction", async () => {
    const { router, user } = renderCompare(["/compare"]);

    await user.click(getStyleToggle("Modern SaaS"));
    expect(currentUrl(router)).toBe("/compare?styles=modern-saas");
    expect(router.navigationType).toBe("PUSH");

    await user.click(getStyleToggle("Glassmorphism"));
    expect(currentUrl(router)).toBe("/compare?styles=modern-saas,glassmorphism");
    expect(router.navigationType).toBe("PUSH");

    await user.click(getRemoveButton("Modern SaaS"));
    expect(currentUrl(router)).toBe("/compare?styles=glassmorphism");
    expect(router.navigationType).toBe("PUSH");

    await user.click(getStyleToggle("Glassmorphism"));
    expect(currentUrl(router)).toBe("/compare");
    expect(router.navigationType).toBe("PUSH");

    goBack(router);
    expect(currentUrl(router)).toBe("/compare?styles=glassmorphism");

    goBack(router);
    expect(currentUrl(router)).toBe("/compare?styles=modern-saas,glassmorphism");
    expect(getStyleToggle("Modern SaaS").getAttribute("aria-pressed")).toBe("true");
    expect(getStyleToggle("Glassmorphism").getAttribute("aria-pressed")).toBe("true");

    goBack(router);
    expect(currentUrl(router)).toBe("/compare?styles=modern-saas");

    goBack(router);
    expect(currentUrl(router)).toBe("/compare");
    expect(getStyleToggle("Modern SaaS").getAttribute("aria-pressed")).toBe("false");
  });

  it("replaces the history entry when the context changes", async () => {
    const { router, user } = renderCompare(["/compare", "/compare?styles=modern-saas"], { initialIndex: 1 });

    await user.selectOptions(getContextSelect(), "dashboard-admin");
    expect(currentUrl(router)).toBe("/compare?styles=modern-saas&context=dashboard-admin");
    expect(router.navigationType).toBe("REPLACE");

    await user.selectOptions(getContextSelect(), "ecommerce");
    expect(currentUrl(router)).toBe("/compare?styles=modern-saas&context=ecommerce");
    expect(router.navigationType).toBe("REPLACE");
    expect(getContextSelect().value).toBe("ecommerce");

    goBack(router);
    expect(currentUrl(router)).toBe("/compare");
    expect(getContextSelect().value).toBe("general");
  });

  it("keeps every other direction aria-disabled with the limit explanation once three are selected", async () => {
    const { router, user } = renderCompare(["/compare?styles=modern-saas,minimal-clean,enterprise-admin"]);
    const toggles = within(getDirections()).getAllByRole<HTMLButtonElement>("button");
    const selected = toggles.filter((toggle) => toggle.getAttribute("aria-pressed") === "true");
    const unavailable = toggles.filter((toggle) => toggle.getAttribute("aria-pressed") === "false");
    const fourth = getStyleToggle("Glassmorphism");
    const descriptionId = fourth.getAttribute("aria-describedby");
    const entryKey = router.location.key;

    expect(selected).toHaveLength(3);
    expect(unavailable).toHaveLength(toggles.length - 3);
    expect(unavailable).toContain(fourth);
    expect(readable(within(getDirections()).getByRole("status").textContent))
      .toBe("3 of 3 selected. The comparison is full.");
    expect(descriptionId).toBeTruthy();
    expect(readable(document.getElementById(descriptionId ?? "")?.textContent ?? null)).toBe(LIMIT_EXPLANATION);

    for (const toggle of unavailable) {
      expect(toggle.getAttribute("aria-disabled")).toBe("true");
      expect(toggle.getAttribute("aria-describedby")).toBe(descriptionId);
      expect(toggle.disabled).toBe(false);
    }

    for (const toggle of selected) {
      expect(toggle.getAttribute("aria-disabled")).toBeNull();
      expect(toggle.getAttribute("aria-describedby")).toBeNull();
    }

    await user.click(fourth);

    expect(currentUrl(router)).toBe("/compare?styles=modern-saas,minimal-clean,enterprise-admin");
    expect(router.location.key).toBe(entryKey);
    expect(fourth.getAttribute("aria-pressed")).toBe("false");

    await user.click(getStyleToggle("Enterprise / Admin"));

    expect(getStyleToggle("Glassmorphism").getAttribute("aria-disabled")).toBeNull();
    expect(screen.queryByText(LIMIT_EXPLANATION)).toBeNull();
  });
});

describe("ComparePage link adjustment notice", () => {
  it("dismissing clears the notice from its history entry and focuses the context select", async () => {
    const { router, user } = renderCompare(["/compare?styles=modern-saas,not-a-style"]);

    expect(getNoticeItems()).toEqual([INVALID_SLUG_ITEM]);

    await user.click(screen.getByLabelText("Dismiss link adjustment message"));

    expect(queryNotice()).toBeNull();
    expect(screen.queryByLabelText("Dismiss link adjustment message")).toBeNull();
    expect(currentUrl(router)).toBe("/compare?styles=modern-saas");
    expect(router.navigationType).toBe("REPLACE");
    expect(router.location.state).toBeNull();
    expect(document.activeElement).toBe(getContextSelect());

    navigateTo(router, "/methodology");
    goBack(router);

    expect(currentUrl(router)).toBe("/compare?styles=modern-saas");
    expect(queryNotice()).toBeNull();
  });
});

describe("ComparePage focus after removing a direction", () => {
  it.each([
    { removed: "Modern SaaS", focused: "Minimal / Clean", place: "the next card" },
    { removed: "Minimal / Clean", focused: "Enterprise / Admin", place: "the next card" },
    { removed: "Enterprise / Admin", focused: "Minimal / Clean", place: "the previous card" },
  ])("moves focus to $place after $removed is removed from three directions", async ({ removed, focused }) => {
    const { user } = renderCompare(["/compare?styles=modern-saas,minimal-clean,enterprise-admin"]);

    await user.click(getRemoveButton(removed));

    expect(screen.queryByLabelText(removeLabel(removed))).toBeNull();
    expect(document.activeElement).toBe(getRemoveButton(focused));
  });

  it("returns focus to the setup toggle with a visible ring when the comparison closes", async () => {
    const { router, user } = renderCompare(["/compare?styles=modern-saas,minimal-clean"]);

    scrollIntoView.mockClear();
    await user.click(getRemoveButton("Minimal / Clean"));

    const toggle = getStyleToggle("Minimal / Clean");

    expect(currentUrl(router)).toBe("/compare?styles=modern-saas");
    expect(document.activeElement).toBe(toggle);
    expect(toggle.hasAttribute("data-focus-return")).toBe(true);
    expect(scrollIntoView).toHaveBeenCalledWith({ block: "nearest" });
    expect(scrollIntoView.mock.contexts).toContain(toggle);

    await user.tab();

    expect(document.activeElement).not.toBe(toggle);
    expect(toggle.hasAttribute("data-focus-return")).toBe(false);
  });

  it("moves focus to the At a glance heading when a suggested pair opens the comparison", async () => {
    const { router, user } = renderCompare(["/compare"]);

    await user.click(getLinkTo("/compare?styles=modern-saas,minimal-clean"));

    expect(currentUrl(router)).toBe("/compare?styles=modern-saas,minimal-clean");
    expect(document.activeElement)
      .toBe(within(getSection("at-a-glance")).getByRole("heading", { level: 2, name: "At a glance" }));
  });
});

describe("ComparePage section links and fragments", () => {
  it("scrolls each section link to its section and focuses its heading without writing a fragment", () => {
    const { router } = renderCompare(["/compare?styles=modern-saas,minimal-clean"]);
    const entryKey = router.location.key;
    const navigation = screen.getByLabelText("Comparison sections");

    for (const { label, id, heading } of SECTIONS) {
      const section = getSection(id);
      const sectionHeading = within(section).getByRole("heading", { level: 2, name: heading });

      scrollIntoView.mockClear();
      const followed = fireEvent.click(within(navigation).getByRole("link", { name: label }));

      expect(followed, `${label} cancels the fragment navigation`).toBe(false);
      expect(scrollIntoView, label).toHaveBeenCalledTimes(1);
      expect(scrollIntoView, label).toHaveBeenCalledWith({ behavior: "smooth" });
      expect(scrollIntoView.mock.contexts[0], label).toBe(section);
      expect(document.activeElement, label).toBe(sectionHeading);
      expect(sectionHeading.getAttribute("tabindex"), label).toBe("-1");
    }

    expect(currentUrl(router)).toBe("/compare?styles=modern-saas,minimal-clean");
    expect(router.location.key).toBe(entryKey);
  });

  it("jumps to the section without smooth scrolling when the reader prefers reduced motion", () => {
    prefersReducedMotion = true;
    renderCompare(["/compare?styles=modern-saas,minimal-clean"]);

    scrollIntoView.mockClear();
    fireEvent.click(within(screen.getByLabelText("Comparison sections")).getByRole("link", { name: "Visual DNA" }));

    expect(scrollIntoView).toHaveBeenCalledWith({ behavior: "auto" });
    expect(scrollIntoView.mock.contexts[0]).toBe(getSection("visual-dna"));
  });

  it("lands a fragment deep link on its section on the first render of the document only", async () => {
    // A fresh module stands for a fresh document: Compare has not rendered in it yet.
    vi.resetModules();
    const { default: FreshComparePage } = await import("./ComparePage");
    const { router } = renderCompare(["/compare?styles=modern-saas,minimal-clean#criteria"], {
      page: FreshComparePage,
    });

    expect(scrollIntoView).toHaveBeenCalledTimes(1);
    expect(scrollIntoView.mock.contexts[0]).toBe(getSection("criteria"));

    navigateTo(router, "/methodology");
    scrollIntoView.mockClear();
    goBack(router);

    expect(currentUrl(router)).toBe("/compare?styles=modern-saas,minimal-clean#criteria");
    expect(router.navigationType).toBe("POP");
    expect(scrollIntoView).not.toHaveBeenCalled();

    navigateTo(router, "/methodology");
    navigateTo(router, "/compare?styles=modern-saas,minimal-clean#visual-dna");

    expect(router.navigationType).toBe("PUSH");
    expect(scrollIntoView).toHaveBeenCalledTimes(1);
    expect(scrollIntoView.mock.contexts[0]).toBe(getSection("visual-dna"));
  });
});

describe("ComparePage same-context specimens", () => {
  it("renders one dashboard specimen per selected style as the selection changes", async () => {
    const { user } = renderCompare(["/compare?styles=modern-saas,glassmorphism"]);

    expect(getSpecimens()).toEqual([
      ["Modern SaaS dashboard specimen", "modern-saas"],
      ["Glassmorphism dashboard specimen", "glassmorphism"],
    ]);

    await user.click(getStyleToggle("Web 2.0 Gloss / Frutiger Aero"));

    expect(getSpecimens()).toEqual([
      ["Modern SaaS dashboard specimen", "modern-saas"],
      ["Glassmorphism dashboard specimen", "glassmorphism"],
      ["Web 2.0 Gloss / Frutiger Aero dashboard specimen", "web20-gloss"],
    ]);
    expect(within(getSection("same-context")).queryAllByLabelText(/ dashboard specimen$/)).toHaveLength(3);

    await user.click(getRemoveButton("Modern SaaS"));

    expect(getSpecimens()).toEqual([
      ["Glassmorphism dashboard specimen", "glassmorphism"],
      ["Web 2.0 Gloss / Frutiger Aero dashboard specimen", "web20-gloss"],
    ]);

    await user.click(getRemoveButton("Glassmorphism"));

    expect(getSpecimens()).toEqual([]);
    expect(document.getElementById("same-context")).toBeNull();
  });
});
