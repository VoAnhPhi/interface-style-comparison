import { expect, test, type Page } from "@playwright/test";
import {
  WEBKIT_TAB_ORDER,
  armScrollTriggerRefresh,
  findHiddenContent,
  openRoute,
  scrollTriggerCount,
  settle,
  viewportTop,
  waitForScrollToSettle,
  waitForScrollTriggerRefresh,
} from "./helpers";

// The landing is where the motion lives: these specs run with motion allowed.
test.use({ contextOptions: { reducedMotion: "no-preference" } });

type FocusFrame = { focused: boolean; name: string; opacity: number; ring: boolean; visibility: string };
type FocusProbe = { e2eFocusFrames: FocusFrame[]; e2eVisited: WeakSet<Element> };

/**
 * Records, in the first animation frame after each focus change, what the
 * reader sees of the focused element: its effective opacity (its own times
 * every ancestor's), its visibility, and whether it or a close ancestor (a
 * card that draws the ring with :has()) shows an outline. `focused` confirms
 * the element still held focus when that frame was measured.
 */
async function recordFocusFrames(page: Page) {
  await page.addInitScript(() => {
    const frames: Array<{ focused: boolean; name: string; opacity: number; ring: boolean; visibility: string }> = [];
    (window as unknown as { e2eFocusFrames: typeof frames }).e2eFocusFrames = frames;
    document.addEventListener("focusin", (event) => {
      const focused = event.target;
      if (!(focused instanceof HTMLElement)) return;
      requestAnimationFrame(() => {
        let opacity = 1;
        for (let node: HTMLElement | null = focused; node; node = node.parentElement) {
          opacity *= parseFloat(getComputedStyle(node).opacity);
        }
        let ring = false;
        for (let node: HTMLElement | null = focused, depth = 0; node && depth < 4; node = node.parentElement, depth += 1) {
          const style = getComputedStyle(node);
          if (style.outlineStyle !== "none" && parseFloat(style.outlineWidth) >= 1) {
            ring = true;
            break;
          }
        }
        const name = (focused.getAttribute("aria-label") || focused.textContent || focused.tagName).trim().replace(/\s+/g, " ").slice(0, 50);
        frames.push({ focused: document.activeElement === focused, name, opacity, ring, visibility: getComputedStyle(focused).visibility });
      });
    }, true);
  });
}

/**
 * Presses Tab until focus leaves the page or comes back around. Each press
 * waits for its stop's first frame to be recorded, so every stop is measured
 * while it still holds focus. Returns the recorded frames.
 */
async function tabThroughPage(page: Page): Promise<FocusFrame[]> {
  await page.evaluate(() => {
    (window as unknown as FocusProbe).e2eVisited = new WeakSet();
  });
  for (let step = 0; step < 150; step += 1) {
    const recorded = await page.evaluate(() => (window as unknown as FocusProbe).e2eFocusFrames.length);
    await page.keyboard.press("Tab");
    const state = await page.evaluate(() => {
      const { e2eVisited: visited } = window as unknown as FocusProbe;
      const focused = document.activeElement;
      if (!focused || focused === document.body) return "left the page";
      if (visited.has(focused)) return "wrapped";
      visited.add(focused);
      return "stop";
    });
    if (state !== "stop") break;
    await page.waitForFunction((count) => (window as unknown as FocusProbe).e2eFocusFrames.length > count, recorded);
  }
  const frames = await page.evaluate(() => (window as unknown as FocusProbe).e2eFocusFrames);
  expect(frames.filter((frame) => !frame.focused).map((frame) => frame.name), "every stop was measured while focused").toEqual([]);
  return frames;
}

async function scrollToTheEnd(page: Page, viewport: { width: number; height: number }) {
  await page.mouse.move(viewport.width / 2, viewport.height / 2);
  for (let step = 0; step < 80; step += 1) {
    const atEnd = await page.evaluate(() => window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2);
    if (atEnd) break;
    await page.mouse.wheel(0, 600);
  }
  await waitForScrollToSettle(page);
}

/**
 * The reading position survives: the page neither returns to the top nor
 * jumps elsewhere. A reflow may shift it by a line or two (WebKit moved 11px
 * after the rotation), so a 32px band separates "kept" from "lost".
 */
async function expectScrollPosition(page: Page, expected: number) {
  await expect.poll(
    () => page.evaluate((target) => Math.abs(Math.round(window.scrollY) - target), expected),
    { message: `the page stays near ${expected}px` },
  ).toBeLessThanOrEqual(32);
}

test.describe("landing motion (J5)", () => {
  for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    test.describe(`at ${viewport.width}px`, () => {
      test.use({ viewport });

      test("nothing stays hidden after scrolling to the end", { tag: "@smoke" }, async ({ page }) => {
        await openRoute(page, "/");
        await scrollToTheEnd(page, viewport);
        await expect.poll(() => findHiddenContent(page, ".landing-page"), { timeout: 10_000 }).toEqual([]);
      });

      test("every Tab stop is fully opaque on the first frame", { tag: "@smoke" }, async ({ browserName, page }) => {
        test.skip(browserName === "webkit", WEBKIT_TAB_ORDER);
        await recordFocusFrames(page);
        await openRoute(page, "/");
        const stops = await tabThroughPage(page);

        expect(stops.length, "Tab reached the landing's links and buttons").toBeGreaterThan(20);
        expect(stops
          .filter((stop) => stop.opacity < 0.999 || stop.visibility !== "visible")
          .map((stop) => `"${stop.name}" at opacity ${stop.opacity.toFixed(2)}, ${stop.visibility}`)).toEqual([]);
      });

      test("every Tab stop shows a focus ring", { tag: "@smoke" }, async ({ browserName, page }) => {
        test.skip(browserName === "webkit", WEBKIT_TAB_ORDER);
        await recordFocusFrames(page);
        await openRoute(page, "/");
        const stops = await tabThroughPage(page);

        expect(stops.length, "Tab reached the landing's links and buttons").toBeGreaterThan(20);
        expect(stops.filter((stop) => !stop.ring).map((stop) => `"${stop.name}" shows no outline`)).toEqual([]);
      });
    });
  }

  test("ScrollTriggers return to zero after leaving the page", { tag: "@smoke" }, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await openRoute(page, "/");
    await expect.poll(() => scrollTriggerCount(page), { message: "the landing created its ScrollTriggers" }).toBeGreaterThan(0);

    await page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name: "Compare" }).click();
    await expect(page).toHaveURL(/\/compare$/);
    await settle(page);
    expect(await scrollTriggerCount(page)).toBe(0);
  });

  test("rotating a phone or toggling reduced motion keeps the scroll position", { tag: "@smoke" }, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await openRoute(page, "/");
    await page.evaluate(() => window.scrollTo({
      behavior: "instant",
      left: 0,
      top: Math.round((document.documentElement.scrollHeight - window.innerHeight) * 0.6),
    }));
    await waitForScrollToSettle(page);
    const position = await page.evaluate(() => Math.round(window.scrollY));
    expect(position).toBeGreaterThan(1000);

    await armScrollTriggerRefresh(page);
    await page.setViewportSize({ width: 844, height: 390 });
    await waitForScrollTriggerRefresh(page);
    await expectScrollPosition(page, position);

    await armScrollTriggerRefresh(page);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await waitForScrollTriggerRefresh(page);
    await expectScrollPosition(page, position);

    await armScrollTriggerRefresh(page);
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await waitForScrollTriggerRefresh(page);
    await expectScrollPosition(page, position);
  });

  for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    test(`a fresh /#compare load lands on its section without a layout shift after landing at ${viewport.width}px`, async ({ browserName, page }) => {
      test.skip(browserName !== "chromium", "The Layout Instability API is only available in Chromium.");
      await page.setViewportSize(viewport);
      await page.addInitScript(() => {
        const record = { landedAt: -1, shifts: [] as Array<{ startTime: number; value: number }> };
        (window as unknown as { e2eLayout: typeof record }).e2eLayout = record;
        addEventListener("scroll", () => {
          if (record.landedAt < 0 && window.scrollY > 0) record.landedAt = performance.now();
        }, { passive: true });
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            record.shifts.push({ startTime: entry.startTime, value: (entry as PerformanceEntry & { value: number }).value });
          }
        }).observe({ buffered: true, type: "layout-shift" });
      });

      await page.goto("/#compare");
      await settle(page);
      await expect.poll(async () => Math.abs(await viewportTop(page, "#compare"))).toBeLessThanOrEqual(1.5);
      await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));

      const record = await page.evaluate(() =>
        (window as unknown as { e2eLayout: { landedAt: number; shifts: Array<{ startTime: number; value: number }> } }).e2eLayout);
      expect(record.landedAt, "the page jumped to #compare").toBeGreaterThan(0);
      const after = record.shifts
        .filter((shift) => shift.startTime >= record.landedAt)
        .map((shift) => `${shift.value.toFixed(4)} at ${Math.round(shift.startTime)}ms (landed at ${Math.round(record.landedAt)}ms)`);
      expect(after).toEqual([]);
    });
  }

  test("the closing call to action lifts on hover", { tag: "@smoke" }, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await openRoute(page, "/");
    const cta = page.locator(".landing-closing .landing-button");
    await cta.scrollIntoViewIfNeeded();
    await waitForScrollToSettle(page);
    // The entrance clears its inline transform and opacity when it ends.
    await expect.poll(() => cta.evaluate((element) => {
      const { opacity, transform, translate } = (element as HTMLElement).style;
      return `${opacity}${transform}${translate}`;
    })).toBe("");

    const resting = await cta.boundingBox();
    expect(resting).not.toBeNull();
    await cta.hover();
    await expect.poll(async () => {
      const hovered = await cta.boundingBox();
      return resting && hovered ? Math.round((resting.y - hovered.y) * 10) / 10 : 0;
    }, { message: "the button rises on hover" }).toBeGreaterThanOrEqual(1.5);
  });
});
