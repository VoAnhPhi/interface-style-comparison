import { expect, test } from "@playwright/test";
import {
  COMPARE_WITH_THREE_STYLES,
  STYLE_SLUGS,
  WEBKIT_TAB_ORDER,
  countRows,
  openRoute,
  settle,
  waitForScrollToSettle,
} from "./helpers";

test.describe("compare (J3)", () => {
  for (const width of [1440, 1024, 720]) {
    // Visual DNA is a matrix too since the layout redesign (phase 6); these checks are about the criteria one.
    test(`the criteria matrix header row sticks under the measured site header at ${width}px`, { tag: width === 1440 ? "@smoke" : [] }, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await openRoute(page, COMPARE_WITH_THREE_STYLES);
      await expect(page.locator("#criteria .cmp-matrix")).toBeVisible();

      await page.evaluate(() => {
        const matrix = document.querySelector("#criteria .cmp-matrix");
        if (!matrix) throw new Error("The criteria matrix is missing");
        const box = matrix.getBoundingClientRect();
        window.scrollTo({ behavior: "instant", left: 0, top: box.top + window.scrollY + box.height / 2 });
      });

      await expect.poll(() => page.evaluate(() => {
        const header = document.querySelector(".site-header")?.getBoundingClientRect();
        const headerCell = document.querySelector("#criteria .cmp-matrix thead th")?.getBoundingClientRect();
        if (!header || !headerCell) return "missing header or header row";
        if (Math.abs(header.top) > 0.5) return `the site header is not pinned (top ${header.top})`;
        const gap = headerCell.top - header.bottom;
        return Math.abs(gap) <= 1 ? "under the header" : `header row top ${headerCell.top}, site header bottom ${header.bottom}`;
      })).toBe("under the header");
    });
  }

  for (const width of [1440, 1024, 720, 390]) {
    test(`backward Tab through the criteria never hides focus under the sticky chrome at ${width}px`, { tag: "@smoke" }, async ({ browserName, page }) => {
      test.skip(browserName === "webkit", WEBKIT_TAB_ORDER);
      await page.setViewportSize({ width, height: 900 });
      await openRoute(page, COMPARE_WITH_THREE_STYLES);
      await page.locator("#criteria .cmp-footnote a").focus();

      const hidden: string[] = [];
      let stops = 0;
      for (let step = 0; step < 80; step += 1) {
        await page.keyboard.press("Shift+Tab");
        const stop = await page.evaluate(() => {
          const focused = document.activeElement;
          if (!(focused instanceof HTMLElement) || !focused.closest("#criteria")) return null;
          const box = focused.getBoundingClientRect();
          const chrome = [document.querySelector(".site-header"), focused.closest("thead") ? null : document.querySelector("#criteria .cmp-matrix thead")]
            .filter((element): element is Element => element !== null)
            .map((element) => element.getBoundingClientRect())
            .filter((rect) => rect.height > 0);
          const covered = chrome.some((rect) =>
            box.top < rect.bottom - 0.5 && box.bottom > rect.top + 0.5 && box.left < rect.right && box.right > rect.left);
          const offscreen = box.bottom <= 0 || box.top >= window.innerHeight;
          return { covered, name: (focused.textContent ?? "").trim().slice(0, 40), offscreen };
        });
        if (!stop) break;
        stops += 1;
        if (stop.covered || stop.offscreen) hidden.push(`"${stop.name}" is ${stop.covered ? "under the sticky chrome" : "off screen"}`);
      }

      expect(stops, "Shift+Tab visited the criteria links and disclosures").toBeGreaterThan(10);
      expect(hidden).toEqual([]);
    });
  }

  test("a section link writes no fragment, and Back restores the reading position", { tag: "@smoke" }, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await openRoute(page, COMPARE_WITH_THREE_STYLES);

    await page.getByRole("navigation", { name: "Comparison sections" }).getByRole("link", { name: "Criteria" }).click();
    await waitForScrollToSettle(page);
    expect(new URL(page.url()).hash).toBe("");

    const methodologyLink = page.locator("#criteria .cmp-footnote a");
    await methodologyLink.scrollIntoViewIfNeeded();
    await waitForScrollToSettle(page);
    const readingPosition = await page.evaluate(() => window.scrollY);
    expect(readingPosition).toBeGreaterThan(1000);

    await methodologyLink.click();
    await expect(page).toHaveURL(/\/methodology#evaluation-levels$/);
    await settle(page);

    await page.goBack();
    await expect(page).toHaveURL(COMPARE_WITH_THREE_STYLES);
    await expect(page.locator("#criteria")).toBeVisible();
    await expect.poll(
      () => page.evaluate(() => window.scrollY),
      { message: `Back returns to the reading position ${readingPosition}px` },
    ).toBeGreaterThanOrEqual(readingPosition - 2);
    expect(await page.evaluate(() => window.scrollY)).toBeLessThanOrEqual(readingPosition + 2);
  });

  for (const width of [360, 390]) {
    // Two chips per row on a phone; the row count grows with the catalog (ADR 0012).
    test(`the direction chips sit two to a row at ${width}px`, { tag: "@smoke" }, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await openRoute(page, "/compare");
      await expect(page.locator(".cmp-toggle-grid > li")).toHaveCount(STYLE_SLUGS.length);
      expect(await countRows(page, ".cmp-toggle-grid > li")).toBeLessThanOrEqual(Math.ceil(STYLE_SLUGS.length / 2));
    });
  }
});
