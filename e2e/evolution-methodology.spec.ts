import { expect, test, type Page } from "@playwright/test";
import { findHiddenContent, openRoute, pinnedChromeBottom, settle, viewportTop, waitForScrollToSettle } from "./helpers";

const EVOLUTION_CHROME = [".site-header", ".evo-section-nav"];
const METHODOLOGY_CHROME = [".site-header", ".methodology-toc-mobile"];

/** Polls until the target rests just below the pinned chrome (within the page's anchor gap). */
async function expectBelowChrome(page: Page, targetId: string, chrome: readonly string[]) {
  await expect.poll(async () => {
    const [bottom, top] = await Promise.all([pinnedChromeBottom(page, chrome), viewportTop(page, `[id="${targetId}"]`)]);
    const offset = top - bottom;
    return offset >= -1 && offset <= 32 ? "below the chrome" : `top ${Math.round(top)}px, chrome ends at ${Math.round(bottom)}px`;
  }, { message: `#${targetId} lands below the sticky chrome` }).toBe("below the chrome");
}

const DEEP_LINKS = [
  { chrome: EVOLUTION_CHROME, id: "flat-design-and-metro", page: "/evolution" },
  { chrome: EVOLUTION_CHROME, id: "skeuomorphism-to-flat-design", page: "/evolution" },
  { chrome: EVOLUTION_CHROME, id: "relationship-map", page: "/evolution" },
  { chrome: METHODOLOGY_CHROME, id: "criterion-usability", page: "/methodology" },
  { chrome: METHODOLOGY_CHROME, id: "evaluation-levels", page: "/methodology" },
];

test.describe("evolution and methodology (J4)", () => {
  for (const viewport of [{ width: 1280, height: 800 }, { width: 390, height: 844 }]) {
    test.describe(`at ${viewport.width}px`, () => {
      test.use({ viewport });

      for (const link of DEEP_LINKS) {
        test(`a fresh load of ${link.page}#${link.id} lands below the sticky chrome`, { tag: "@smoke" }, async ({ page }) => {
          await page.goto(`${link.page}#${link.id}`);
          await settle(page);
          await expectBelowChrome(page, link.id, link.chrome);

          const target = page.locator(`[id="${link.id}"]`);
          if (link.page === "/evolution") {
            await expect(target).toHaveClass(/\bis-target\b/);
          } else {
            await expect(target).toHaveAttribute("data-targeted", "true");
          }
        });
      }
    });
  }

  test.describe("on a phone", () => {
    test.use({ viewport: { width: 390, height: 844 } });

    // The bar reads the published chrome height on every scroll, so it never marks the previous section.
    test("the Evolution section bar jumps to each section and marks it", { tag: "@smoke" }, async ({ page }) => {
      await openRoute(page, "/evolution");
      const bar = page.getByRole("navigation", { name: "On this page" });
      await expect(bar).toBeVisible();

      for (const { id, label } of [
        { id: "relationship-map", label: "Map" },
        { id: "transitions", label: "Transitions" },
        { id: "sources", label: "Sources" },
      ]) {
        const link = bar.getByRole("link", { exact: true, name: label });
        await link.click();
        await expect(page).toHaveURL(new RegExp(`/evolution#${id}$`));
        await waitForScrollToSettle(page);
        await expectBelowChrome(page, id, EVOLUTION_CHROME);
        await expect(link).toHaveAttribute("aria-current", "location");
      }
    });

    test("the Methodology contents bar opens, jumps to a section, closes, and names that section", { tag: "@smoke" }, async ({ page }) => {
      await openRoute(page, "/methodology");
      const contents = page.locator("details.methodology-toc-mobile");
      await expect(contents).toBeVisible();

      for (const { id, title } of [
        { id: "claim-types", title: "Claim types" },
        { id: "limitations", title: "Limitations" },
      ]) {
        await contents.locator("summary").click();
        await expect(contents).toHaveAttribute("open", "");
        await contents.getByRole("link", { name: title }).click();
        await expect(page).toHaveURL(new RegExp(`/methodology#${id}$`));
        await waitForScrollToSettle(page);
        await expectBelowChrome(page, id, METHODOLOGY_CHROME);
        await expect(contents).not.toHaveAttribute("open", /.*/);
        await expect(contents.locator(".methodology-toc-mobile-current")).toHaveText(title);
      }
    });
  });

  for (const path of ["/evolution", "/methodology"]) {
    test(`reduced motion leaves nothing hidden on ${path}`, { tag: "@smoke" }, async ({ page }) => {
      await openRoute(page, path);
      expect(await findHiddenContent(page, "#main"), "hidden on arrival").toEqual([]);

      // GSAP writes start states inline; with reduced motion none may exist.
      const animated = await page.evaluate(() =>
        Array.from(document.querySelectorAll<HTMLElement>("[data-evo-intro], [data-evo-reveal], .evo-period-bar, .evo-hero-span-dot, .evo-hero-span-line"))
          .filter((element) => getComputedStyle(element).opacity !== "1"
            || element.style.opacity !== ""
            || element.style.transform !== ""
            || element.style.visibility !== "")
          .map((element) => `${(element.textContent || element.className).trim().slice(0, 40)}: ${element.getAttribute("style")}`));
      expect(animated, "motion targets rest in their final state").toEqual([]);

      await page.keyboard.press("End");
      await waitForScrollToSettle(page);
      expect(await findHiddenContent(page, "#main"), "hidden after scrolling to the end").toEqual([]);
    });
  }
});
