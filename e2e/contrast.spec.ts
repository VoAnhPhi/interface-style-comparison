import { expect, test } from "@playwright/test";
import { STYLE_SLUGS, findLowContrastText, openRoute } from "./helpers";

test.describe("normalized section contrast (J7)", () => {
  test.use({ viewport: { width: 1280, height: 900 } });

  for (const slug of STYLE_SLUGS) {
    test(`${slug}: text in the normalized sections meets 4.5:1`, async ({ page }) => {
      test.slow();
      await openRoute(page, `/styles/${slug}`);
      await expect(page.locator(".normalized-dossier .dash-specimen[data-style]")).toBeVisible();

      expect(await findLowContrastText(page, ".normalized-dossier", 4.5)).toEqual([]);
    });
  }
});
