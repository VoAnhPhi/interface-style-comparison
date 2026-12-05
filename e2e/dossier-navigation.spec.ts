import { expect, test, type Page } from "@playwright/test";
import { WEBKIT_TAB_ORDER, openRoute, pinnedChromeBottom, viewportTop, waitForScrollToSettle } from "./helpers";

const DOSSIER = "/styles/modern-saas";
const SECTION_NAV = 'nav[aria-label="Dossier sections"]';
const PINNED_CHROME = [".app-header", ".dossier-tabs"];

function sectionLink(page: Page, label: string) {
  return page.locator(SECTION_NAV).getByRole("link", { exact: true, name: label });
}

async function markedSection(page: Page): Promise<string | null> {
  return page.evaluate((nav) => document.querySelector(`${nav} a[aria-current="true"]`)?.textContent ?? null, SECTION_NAV);
}

/**
 * The section a reader is in: the last one, in page order, whose top has
 * passed the reading line just below the pinned chrome. The line is checked
 * at two depths so a section edge that sits exactly on it accepts either answer.
 * Folded reference tabs are skipped, as the nav skips them.
 * At the end of the page the last section is accepted too: the nav marks it
 * there even when it is too short to reach the reading line.
 */
async function sectionsInView(page: Page): Promise<string[]> {
  const chromeBottom = await pinnedChromeBottom(page, PINNED_CHROME);
  return page.evaluate(({ lines, nav }) => {
    const links = Array.from(document.querySelectorAll<HTMLAnchorElement>(`${nav} a`));
    const answers = lines.map((line) => {
      let current = links[0];
      for (const link of links) {
        const section = document.getElementById(link.hash.slice(1));
        // A folded reference tab (layout redesign, phase 4) is not where anyone reads.
        if (section && !section.hasAttribute("hidden") && section.getBoundingClientRect().top <= line) current = link;
      }
      return current.textContent ?? "";
    });
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    if (maxScroll > 0 && window.scrollY >= maxScroll - 1) answers.push(links[links.length - 1].textContent ?? "");
    return [...new Set(answers)];
  }, { lines: [chromeBottom + 18, chromeBottom + 30], nav: SECTION_NAV });
}

async function expectMarkedSectionToMatchScroll(page: Page) {
  await waitForScrollToSettle(page);
  await expect.poll(async () => {
    const [marked, expected] = await Promise.all([markedSection(page), sectionsInView(page)]);
    return marked !== null && expected.includes(marked) ? "in sync" : `marked ${marked}, in view ${expected.join(" or ")}`;
  }).toBe("in sync");
}

test.describe("dossier navigation (J2)", () => {
  for (const viewport of [{ width: 1280, height: 800 }, { width: 390, height: 844 }]) {
    test.describe(`at ${viewport.width}px`, () => {
      test.use({ viewport });

      test("the first Tab reaches the skip links, and skipping lands the dossier title below the sticky chrome", { tag: "@smoke" }, async ({ browserName, page }) => {
        test.skip(browserName === "webkit", WEBKIT_TAB_ORDER);
        await openRoute(page, DOSSIER);

        await page.keyboard.press("Tab");
        const firstStop = await page.evaluate(() => document.activeElement?.textContent?.trim() ?? "nothing");
        const skipToContent = page.getByRole("link", { name: "Skip to content" });
        await expect(skipToContent, `the first Tab focused "${firstStop}"`).toBeFocused();
        await expect(skipToContent).toBeInViewport();

        await page.keyboard.press("Tab");
        const skipToDossier = page.getByRole("link", { name: "Skip to dossier" });
        await expect(skipToDossier).toBeFocused();
        await expect(skipToDossier).toBeInViewport();

        await page.keyboard.press("Enter");
        await expect(page.locator("#dossier-title")).toBeFocused();
        await waitForScrollToSettle(page);
        const titleTop = await viewportTop(page, "#dossier-title");
        expect(titleTop).toBeGreaterThanOrEqual(await pinnedChromeBottom(page, [".app-header"]));
        expect(new URL(page.url()).hash).toBe("");
      });

      test("a section link lands the section below the sticky chrome, marks it, focuses its heading, and writes no fragment", { tag: "@smoke" }, async ({ page }) => {
        await openRoute(page, DOSSIER);

        const sections = [
          { heading: "#normalized-modern-saas-evaluation-title", id: "normalized-modern-saas-evaluation", label: "Evaluation" },
          { heading: "#dossier-modern-saas-tokens > h3", id: "dossier-modern-saas-tokens", label: "Tokens" },
        ];

        for (const section of sections) {
          const link = sectionLink(page, section.label);
          await link.click();
          await waitForScrollToSettle(page);

          await expect(link).toHaveAttribute("aria-current", "true");
          await expect(page.locator(section.heading)).toBeFocused();
          expect(new URL(page.url()).pathname).toBe(DOSSIER);
          expect(new URL(page.url()).hash).toBe("");

          const chromeBottom = await pinnedChromeBottom(page, PINNED_CHROME);
          const top = await viewportTop(page, `#${section.id}`);
          expect(top, `${section.label} lands below the chrome that ends at ${chromeBottom}px`).toBeGreaterThanOrEqual(chromeBottom - 1);
          expect(top, `${section.label} lands right below the chrome that ends at ${chromeBottom}px`).toBeLessThanOrEqual(chromeBottom + 24);
        }
      });

      test("the marked section follows wheel and keyboard scrolling", { tag: "@smoke" }, async ({ page }) => {
        await openRoute(page, DOSSIER);
        await sectionLink(page, "Product fit").click();
        await waitForScrollToSettle(page);
        await expect(sectionLink(page, "Product fit")).toHaveAttribute("aria-current", "true");

        await page.mouse.move(viewport.width / 2, viewport.height / 2);
        await page.mouse.wheel(0, 1800);
        await expectMarkedSectionToMatchScroll(page);
        await page.mouse.wheel(0, -900);
        await expectMarkedSectionToMatchScroll(page);

        for (const key of ["PageDown", "PageDown", "ArrowUp"]) {
          await page.keyboard.press(key);
          await expectMarkedSectionToMatchScroll(page);
        }

        // The visual reference leads the page and Sources ends it (layout redesign phase 0).
        await page.keyboard.press("End");
        await expectMarkedSectionToMatchScroll(page);
        await expect(sectionLink(page, "Sources")).toHaveAttribute("aria-current", "true");

        await page.keyboard.press("Home");
        await expectMarkedSectionToMatchScroll(page);
        await expect(sectionLink(page, "Visual reference")).toHaveAttribute("aria-current", "true");
      });
    });
  }

  test.describe("where the page ends before the last section reaches the top", () => {
    // Sources has been the last section since the visual reference moved to the top
    // (layout redesign phase 0). It is long, so only a tall viewport ends the page first.
    test.use({ viewport: { width: 1920, height: 2400 } });

    // The nav keeps a clicked section until its scroll settles, however late the first scroll event arrives.
    test("the clicked last section stays marked", { tag: "@smoke" }, async ({ page }) => {
      await openRoute(page, "/styles/editorial-portfolio");
      const last = sectionLink(page, "Sources");
      await last.click();
      await waitForScrollToSettle(page);

      const position = await page.evaluate(() => ({
        maxScroll: document.documentElement.scrollHeight - window.innerHeight,
        scrollY: window.scrollY,
      }));
      expect(position.scrollY, "the page scrolled to its end").toBeGreaterThanOrEqual(position.maxScroll - 1);
      const chromeBottom = await pinnedChromeBottom(page, PINNED_CHROME);
      expect(
        await viewportTop(page, "#normalized-editorial-portfolio-sources"),
        "precondition: the page ends before Sources can reach the reading line",
      ).toBeGreaterThan(chromeBottom + 30);

      await expect(last, `marked after the jump: ${await markedSection(page)}`).toHaveAttribute("aria-current", "true");
      // The nav releases a clicked section 150 ms after its scroll settles; it must stay marked after that.
      await page.waitForTimeout(400);
      await expect(last, `marked after the release: ${await markedSection(page)}`).toHaveAttribute("aria-current", "true");
    });
  });
});
