import { expect, test, type Page } from "@playwright/test";
import { openRoute } from "./helpers";

/*
 * The detail panel round trip (layout redesign, phase 4; the one test the
 * owner allowed for the mechanism). The URL key `?detail=<kind>:<id>` is the
 * panel's only state: opening pushes an entry, switching replaces it, Back
 * closes it without moving the page, and Close on a direct visit stays on the
 * site. Focus goes to the panel title and comes back to the trigger.
 */

const DOSSIER = "/styles/neumorphism";
const PANEL = "dialog.detail-panel";

function trigger(page: Page, value: string) {
  return page.locator(`.level-strip a[data-detail-trigger="${value}"]`);
}

async function panelState(page: Page) {
  return page.evaluate((selector) => {
    const dialog = document.querySelector<HTMLDialogElement>(selector);
    return {
      search: location.search,
      open: Boolean(dialog?.open),
      modal: Boolean(dialog?.open && dialog.matches(":modal")),
      title: document.getElementById("detail-panel-title")?.textContent ?? null,
      focus: document.activeElement?.getAttribute("data-detail-trigger") ?? document.activeElement?.id ?? null,
      scrollY: Math.round(window.scrollY),
    };
  }, PANEL);
}

for (const { modal, viewport } of [
  { modal: false, viewport: { width: 1280, height: 800 } },
  { modal: true, viewport: { width: 390, height: 844 } },
  { modal: true, viewport: { width: 812, height: 375 } },
]) {
  test.describe(`detail panel at ${viewport.width}x${viewport.height}`, () => {
    test.use({ viewport });

    test("opens on a push, switches in place, and Back closes it where the reader is", { tag: "@smoke" }, async ({ page }) => {
      await openRoute(page, DOSSIER);
      const historyAtStart = await page.evaluate(() => history.length);

      await trigger(page, "dna:density").click();
      await expect.poll(() => panelState(page)).toMatchObject({
        search: "?detail=dna:density",
        open: true,
        modal,
        title: "Density",
        focus: "detail-panel-title",
      });
      expect(await page.evaluate(() => history.length), "opening pushed one entry").toBe(historyAtStart + 1);

      await page.locator(`${PANEL} .detail-panel-step.is-next`).click();
      await expect.poll(() => panelState(page)).toMatchObject({ search: "?detail=dna:visual-weight", title: "Visual weight" });
      expect(await page.evaluate(() => history.length), "switching replaced the entry").toBe(historyAtStart + 1);

      // The reader reads on; Back then closes the panel without moving the page.
      await page.evaluate(() => window.scrollBy(0, 240));
      const readingAt = (await panelState(page)).scrollY;
      await page.goBack();
      await expect.poll(() => panelState(page)).toMatchObject({ search: "", open: false });
      expect((await panelState(page)).scrollY, "Back kept the reading position").toBe(readingAt);
    });

    test("Escape closes it and focus returns to the trigger", { tag: "@smoke" }, async ({ page }) => {
      await openRoute(page, DOSSIER);

      await trigger(page, "evaluation:accessibility").click();
      await expect.poll(() => panelState(page)).toMatchObject({ open: true, title: "Accessibility" });

      await page.keyboard.press("Escape");
      await expect.poll(() => panelState(page)).toMatchObject({
        search: "",
        open: false,
        focus: "evaluation:accessibility",
      });
    });

    test("Close on a direct visit stays on the dossier", { tag: "@smoke" }, async ({ page }) => {
      await openRoute(page, `${DOSSIER}?detail=fit:dashboard-admin`);
      await expect.poll(() => panelState(page)).toMatchObject({ open: true, title: "Dashboard / Admin" });

      await page.locator(`${PANEL} .detail-panel-close`).click();
      await expect.poll(() => panelState(page)).toMatchObject({ search: "", open: false });
      expect(new URL(page.url()).pathname, "Close never leaves the site").toBe(DOSSIER);
    });
  });
}

test("a detail the dossier does not have is removed with a notice that does not repeat it", { tag: "@smoke" }, async ({ page }) => {
  await openRoute(page, `${DOSSIER}?detail=fit:<script>`);

  await expect.poll(() => panelState(page)).toMatchObject({ search: "", open: false });
  const notice = page.locator(".dossier-notice");
  await expect(notice).toBeVisible();
  await expect(notice).not.toContainText("script");
});
