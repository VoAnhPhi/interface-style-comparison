import { expect, test } from "@playwright/test";
import { STYLE_SLUGS, findLowContrastText, openRoute } from "./helpers";

test.describe("normalized section contrast (J7)", () => {
  test.use({ viewport: { width: 1280, height: 900 } });

  for (const slug of STYLE_SLUGS) {
    test(`${slug}: text in the normalized sections meets 4.5:1`, async ({ page }) => {
      test.slow();
      await openRoute(page, `/styles/${slug}`);
      await expect(page.locator(".normalized-dossier .dash-specimen[data-style]")).toBeVisible();
      // Collapsed rows hide their text from the audit; open them so every research line is checked.
      await page.evaluate(() => {
        document.querySelectorAll<HTMLDetailsElement>(".normalized-dossier details").forEach((details) => {
          details.open = true;
        });
      });

      expect(await findLowContrastText(page, ".normalized-dossier", 4.5)).toEqual([]);
    });
  }
});
