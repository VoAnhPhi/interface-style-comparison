import { expect, test } from "@playwright/test";
import {
  COMPARE_WITH_THREE_STYLES,
  ROUTES,
  STYLE_SLUGS,
  measureHorizontalOverflow,
  openRoute,
} from "./helpers";

const OVERFLOW_WIDTHS = [320, 360, 390, 1024, 1280, 1440] as const;
const SMOKE_WIDTHS: ReadonlySet<number> = new Set([320, 1440]);

test.describe("page width (J1)", () => {
  for (const width of OVERFLOW_WIDTHS) {
    test(`no route scrolls sideways at ${width}px`, { tag: SMOKE_WIDTHS.has(width) ? "@smoke" : [] }, async ({ page }) => {
      test.setTimeout(150_000);
      await page.setViewportSize({ width, height: 900 });

      for (const route of ROUTES) {
        await openRoute(page, route.path);
        const report = await measureHorizontalOverflow(page);
        expect.soft(
          report.scrollableBy,
          `${route.name} (${route.path}) scrolls ${report.scrollableBy}px sideways: ${report.offenders.join("; ")}`,
        ).toBe(0);
      }
    });
  }

  test("the shared navigation keeps one row at 320px", { tag: "@smoke" }, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    const navigations = [
      { path: "/", links: ".landing-nav nav a" },
      { path: "/styles", links: ".app-header-nav a" },
      { path: "/styles/modern-saas", links: ".app-header-nav a" },
      { path: COMPARE_WITH_THREE_STYLES, links: ".site-header .site-nav a" },
      { path: "/evolution", links: ".site-header .site-nav a" },
      { path: "/methodology", links: ".site-header .site-nav a" },
    ];

    for (const { links, path } of navigations) {
      await openRoute(page, path);
      const layout = await page.evaluate((selector) => {
        const anchors = Array.from(document.querySelectorAll(selector));
        const edge = Math.min(document.documentElement.clientWidth, document.documentElement.getBoundingClientRect().right);
        return {
          count: anchors.length,
          pastEdge: anchors.filter((anchor) => anchor.getBoundingClientRect().right > edge + 0.5).map((anchor) => anchor.textContent),
          rows: new Set(anchors.map((anchor) => Math.round(anchor.getBoundingClientRect().top))).size,
        };
      }, links);

      expect.soft(layout, `navigation on ${path}`).toEqual({ count: 5, pastEdge: [], rows: 1 });
    }
  });
});

test.describe("workspace header (J8)", () => {
  test("the last navigation link ends before the search box from 921px to 1100px", { tag: "@smoke" }, async ({ browserName, page }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width: 921, height: 800 });
    await openRoute(page, "/styles/modern-saas");
    const collisions: string[] = [];
    // Chromium sweeps every width; the smoke engines resize slowly, so they sample every 10px and both ends.
    const step = browserName === "chromium" ? 1 : 10;
    const widths = Array.from({ length: Math.floor((1100 - 921) / step) + 1 }, (_, index) => 921 + index * step);
    if (widths[widths.length - 1] !== 1100) widths.push(1100);

    for (const width of widths) {
      await page.setViewportSize({ width, height: 800 });
      const gap = await page.evaluate(() => {
        const links = document.querySelectorAll(".app-header-nav a");
        const last = links[links.length - 1].getBoundingClientRect();
        const search = document.querySelector(".search-trigger");
        if (!search) throw new Error("The search trigger is missing");
        return search.getBoundingClientRect().left - last.right;
      });
      if (gap < 0) collisions.push(`${width}px: the last link runs ${Math.round(-gap * 10) / 10}px under the search box`);
    }

    expect(collisions).toEqual([]);
  });
});

test.describe("dossier cards (J6)", () => {
  for (const width of [1024, 1280, 1440]) {
    test.describe(`at ${width}px`, () => {
      test.use({ viewport: { width, height: 900 } });

      for (const slug of STYLE_SLUGS) {
        test(`${slug}: no level badge or heading crosses its card edge`, async ({ page }) => {
          await openRoute(page, `/styles/${slug}`);

          const report = await page.evaluate(() => {
            // Since the layout redesign (phase 4) the research rows are level-strip rows and related rows.
            const cardSelector = ".level-row, .related-row, .dossier-row, .normalized-card";
            const partSelector = [
              ".level-row-label",
              ".level-row-risks",
              ".dossier-row-label",
              ".dossier-row-note",
              ".cmp-level",
              ".cmp-dna-value",
              ".normalized-card-kicker",
              ".dossier-related-title",
            ].join(", ");
            const crossings: string[] = [];
            const cards = Array.from(document.querySelectorAll(cardSelector));

            for (const card of cards) {
              const box = card.getBoundingClientRect();
              const style = getComputedStyle(card);
              const inner = {
                bottom: box.bottom - parseFloat(style.borderBottomWidth),
                left: box.left + parseFloat(style.borderLeftWidth),
                right: box.right - parseFloat(style.borderRightWidth),
                top: box.top + parseFloat(style.borderTopWidth),
              };

              for (const part of Array.from(card.querySelectorAll(partSelector))) {
                // Text inside a closed disclosure is not on screen.
                if (part.closest(cardSelector) !== card || !part.checkVisibility()) continue;
                const range = document.createRange();
                range.selectNodeContents(part);
                const rects = [part.getBoundingClientRect(), ...Array.from(range.getClientRects())].filter((rect) => rect.width > 0);
                const worst = Math.max(...rects.map((rect) =>
                  Math.max(inner.left - rect.left, rect.right - inner.right, inner.top - rect.top, rect.bottom - inner.bottom)));
                if (worst > 0.5) {
                  const cardName = [...card.classList].slice(0, 2).join(".");
                  crossings.push(`"${part.textContent?.trim().slice(0, 40)}" crosses ${cardName} by ${Math.round(worst * 10) / 10}px`);
                }
              }
            }

            return { cards: cards.length, crossings };
          });

          // 8 Visual DNA, 10 evaluation, and 10 product fit rows at least.
          expect(report.cards, "the dossier renders its research rows").toBeGreaterThanOrEqual(28);
          expect(report.crossings).toEqual([]);
        });
      }
    });
  }
});
