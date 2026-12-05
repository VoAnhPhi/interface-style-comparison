import { expect, test, type Page } from "@playwright/test";
import { auditTextGeometry, openRoute } from "./helpers";

/** The shared reference sections below each scene are not part of the scene audit. */
const REFERENCE_SECTIONS = [".dossier-content-stacked"];
const SCENE_WIDTHS = [1280, 1024, 390] as const;

/**
 * Viewports whose dossier stage measures the widths the renderer stylesheets
 * are written against (enterprise-admin.css and material-fluent.css). Since
 * the layout redesign (phase 4) the rails are gone and the stage holds the
 * scene, so other viewports produce the same widths; the widths are the contract.
 */
const DOSSIER_WIDTHS = [
  { dossier: 318, viewport: 360 },
  { dossier: 522, viewport: 578 },
  { dossier: 616, viewport: 680 },
  { dossier: 682, viewport: 804 },
  { dossier: 1162, viewport: 1300 },
] as const;

/** Content width of the dossier stage, the `dossier` container the scenes query. */
async function dossierWidth(page: Page): Promise<number> {
  return page.evaluate(() => {
    const stage = document.querySelector(".dossier-stage");
    if (!stage) throw new Error("The dossier stage is missing");
    const style = getComputedStyle(stage);
    return Math.round(stage.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight));
  });
}

/** The viewport whose stage measures `dossier` pixels. */
function viewportFor(dossier: (typeof DOSSIER_WIDTHS)[number]["dossier"]): number {
  const entry = DOSSIER_WIDTHS.find((candidate) => candidate.dossier === dossier);
  if (!entry) throw new Error(`No viewport measures a ${dossier}px dossier`);
  return entry.viewport;
}

async function openDossier(page: Page, slug: string, width: number) {
  await page.setViewportSize({ width, height: 900 });
  await openRoute(page, `/styles/${slug}`);
}

test.describe("renderer scene geometry (K1)", () => {
  for (const width of SCENE_WIDTHS) {
    test(`editorial: the hero copy clears the project facts and the gallery quote fits its card at ${width}px`, async ({ page }) => {
      await openDossier(page, "editorial-portfolio", width);

      const collisions = await page.evaluate(() => {
        const facts = document.querySelector(".editorial-project-facts")?.getBoundingClientRect();
        const copy = document.querySelector(".editorial-hero-copy");
        if (!facts || !copy) throw new Error("The editorial hero is missing");
        const found: string[] = [];
        const walker = document.createTreeWalker(copy, NodeFilter.SHOW_TEXT);
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          if (!node.textContent?.trim()) continue;
          const range = document.createRange();
          range.selectNodeContents(node);
          for (const rect of Array.from(range.getClientRects())) {
            const width = Math.min(rect.right, facts.right) - Math.max(rect.left, facts.left);
            const height = Math.min(rect.bottom, facts.bottom) - Math.max(rect.top, facts.top);
            if (width > 0.5 && height > 0.5) {
              found.push(`"${node.textContent.trim().slice(0, 30)}" runs into the project facts`);
              break;
            }
          }
        }
        return found;
      });
      expect(collisions).toEqual([]);
      expect(await auditTextGeometry(page, { root: ".editorial-gallery-quote" })).toEqual([]);
      expect(await auditTextGeometry(page, { root: ".editorial-showcase" })).toEqual([]);
    });

    test(`minimal-clean: the workspace stays inside the dossier panel at ${width}px`, async ({ page }) => {
      await openDossier(page, "minimal-clean", width);

      const escapes = await page.evaluate(() => {
        const panel = document.querySelector(".dossier-panel");
        const workspace = document.querySelector(".minimal-clean-workspace");
        if (!panel || !workspace) throw new Error("The minimal-clean scene is missing");
        const style = getComputedStyle(panel);
        const box = panel.getBoundingClientRect();
        const left = box.left + parseFloat(style.borderLeftWidth) + parseFloat(style.paddingLeft);
        const right = box.right - parseFloat(style.borderRightWidth) - parseFloat(style.paddingRight);
        return [workspace, ...Array.from(workspace.querySelectorAll("*"))]
          .filter((element) => {
            const rect = element.getBoundingClientRect();
            return rect.width > 0 && (rect.left < left - 0.5 || rect.right > right + 0.5);
          })
          .slice(0, 5)
          .map((element) => {
            const rect = element.getBoundingClientRect();
            return `${element.tagName.toLowerCase()}.${[...element.classList].join(".")} spans ${Math.round(rect.left)}-${Math.round(rect.right)}px, the panel ${Math.round(left)}-${Math.round(right)}px`;
          });
      });
      expect(escapes).toEqual([]);
      expect(await auditTextGeometry(page, { root: ".minimal-clean-workspace" })).toEqual([]);
    });

    for (const scene of [
      { root: ".neumorph-dossier-layout", slug: "neumorphism" },
      { root: ".clay-dossier-layout", slug: "claymorphism" },
      { root: ".skeuo-dossier-layout", slug: "skeuomorphism" },
    ]) {
      test(`${scene.slug}: no text crosses its card, is clipped, or overlaps other text at ${width}px`, async ({ page }) => {
        await openDossier(page, scene.slug, width);
        expect(await auditTextGeometry(page, { exclude: REFERENCE_SECTIONS, root: scene.root })).toEqual([]);
      });
    }
  }

  // 1440px is added because there the console's command column drops under 400px and the pipeline
  // steps down to two rows of three.
  for (const width of [...SCENE_WIDTHS, 1440]) {
    test(`dark-futuristic: every pipeline label fits its step at ${width}px`, async ({ page }) => {
      await openDossier(page, "dark-futuristic", width);

      const problems = await page.evaluate(() => {
        const steps = Array.from(document.querySelectorAll<HTMLButtonElement>(".dark-pipeline > button"));
        const found: string[] = [];
        const labels = steps.map((step) => {
          const label = step.querySelector("span:not(.fa-icon)");
          if (!label) throw new Error("A pipeline step has no label");
          const range = document.createRange();
          range.selectNodeContents(label);
          return { box: step.getBoundingClientRect(), name: label.textContent ?? "", text: range.getBoundingClientRect() };
        });
        const connectors = steps
          .map((step) => step.querySelector(":scope > i"))
          .filter((connector): connector is Element => connector !== null && getComputedStyle(connector).display !== "none")
          .map((connector) => connector.getBoundingClientRect());
        const intersects = (a: DOMRect, b: DOMRect) =>
          Math.min(a.right, b.right) - Math.max(a.left, b.left) > 0.5 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 0.5;

        for (const [index, { box, name, text }] of labels.entries()) {
          if (text.left < box.left - 0.5 || text.right > box.right + 0.5 || text.top < box.top - 0.5 || text.bottom > box.bottom + 0.5) {
            found.push(`"${name}" crosses its step`);
          }
          labels.forEach((other, otherIndex) => {
            if (otherIndex !== index && intersects(text, other.box)) found.push(`"${name}" runs into the "${other.name}" step`);
          });
          if (connectors.some((connector) => intersects(text, connector))) found.push(`"${name}" runs into a connector`);
        }
        return { count: steps.length, found };
      });

      expect(problems.count).toBe(6);
      expect(problems.found).toEqual([]);
      expect(await auditTextGeometry(page, { root: ".dark-pipeline" })).toEqual([]);
    });
  }

  for (const { dossier, viewport } of DOSSIER_WIDTHS) {
    test(`enterprise-admin: the scene text fits at a ${dossier}px dossier`, async ({ page }) => {
      await openDossier(page, "enterprise-admin", viewport);
      expect(await dossierWidth(page)).toBe(dossier);
      expect(await auditTextGeometry(page, { exclude: REFERENCE_SECTIONS, root: ".enterprise-admin-dossier-layout" })).toEqual([]);
    });

    test(`material-fluent: the board text fits at a ${dossier}px dossier`, async ({ page }) => {
      await openDossier(page, "material-fluent", viewport);
      expect(await dossierWidth(page)).toBe(dossier);
      expect(await auditTextGeometry(page, { root: ".material-reference-board" })).toEqual([]);
    });
  }
});

test.describe("editorial at 1920px (K2)", () => {
  test("the hero copy still sits beside the project facts", async ({ page }) => {
    await openDossier(page, "editorial-portfolio", 1920);

    const layout = await page.evaluate(() => {
      const copy = document.querySelector(".editorial-hero-copy")?.getBoundingClientRect();
      const facts = document.querySelector(".editorial-project-facts")?.getBoundingClientRect();
      const headline = document.querySelector(".editorial-hero-copy h3");
      if (!copy || !facts || !headline) throw new Error("The editorial hero is missing");
      const range = document.createRange();
      range.selectNodeContents(headline);
      return {
        copyRight: copy.right,
        factsLeft: facts.left,
        headlineRight: Math.max(...Array.from(range.getClientRects()).map((rect) => rect.right)),
        sharedHeight: Math.min(copy.bottom, facts.bottom) - Math.max(copy.top, facts.top),
      };
    });

    expect(layout.sharedHeight, "copy and facts share a row").toBeGreaterThan(100);
    expect(layout.factsLeft, "the facts start after the copy column").toBeGreaterThanOrEqual(layout.copyRight - 0.5);
    expect(layout.headlineRight, "the headline ends before the facts").toBeLessThanOrEqual(layout.factsLeft);
  });
});

test.describe("enterprise table columns (K3)", () => {
  for (const { dossier, lines } of [
    { dossier: 522, lines: 2 },
    { dossier: 616, lines: 1 },
    { dossier: 682, lines: 1 },
  ] as const) {
    test(`header and row cells line up in the ${lines === 1 ? "one-line" : "two-line"} layout at a ${dossier}px dossier`, async ({ page }) => {
      await openDossier(page, "enterprise-admin", viewportFor(dossier));

      const report = await page.evaluate(() => {
        const table = document.querySelector(".enterprise-admin-table");
        const head = table?.querySelector(".enterprise-admin-table-head");
        if (!table || !head) throw new Error("The queue table is missing");
        const rows = Array.from(table.querySelectorAll(".enterprise-admin-row"));
        // Cells whose vertical centers lie within 8px share a line; returns each cell's line number.
        const linesOf = (row: Element) => {
          const cells = Array.from(row.children).map((cell) => cell.getBoundingClientRect());
          const centers = cells.map((rect) => (rect.top + rect.bottom) / 2);
          const starts: number[] = [];
          for (const center of [...centers].sort((a, b) => a - b)) {
            if (starts.length === 0 || center - starts[starts.length - 1] > 8) starts.push(center);
          }
          return {
            lefts: cells.map((rect) => rect.left),
            lines: centers.map((center) => starts.filter((start) => start <= center).length - 1),
            total: starts.length,
          };
        };
        const header = linesOf(head);
        const misaligned: string[] = [];

        for (const row of rows) {
          const cells = linesOf(row);
          const name = row.children[1]?.textContent;
          cells.lefts.forEach((left, index) => {
            const offset = left - header.lefts[index];
            if (Math.abs(offset) > 0.5) misaligned.push(`row "${name}" cell ${index + 1} starts ${Math.round(offset * 10) / 10}px off its header`);
            if (cells.lines[index] !== header.lines[index]) misaligned.push(`row "${name}" cell ${index + 1} sits on another line than its header`);
          });
        }

        return { headerLines: header.total, misaligned, rows: rows.length };
      });

      expect(report.headerLines, "layout under test").toBe(lines);
      expect(report.rows).toBeGreaterThan(0);
      expect(report.misaligned).toEqual([]);
    });
  }
});

test.describe("Modern SaaS navigation (K5)", () => {
  const LABELS = ["Overview", "Analytics", "Projects", "Users", "Billing", "Integrations", "Settings"];

  for (const { layout, width } of [
    { layout: "icon rail", width: viewportFor(522) },
    { layout: "phone top bar", width: 390 },
  ]) {
    test(`the navigation buttons keep their accessible names in the ${layout} at ${width}px`, { tag: "@smoke" }, async ({ page }) => {
      await openDossier(page, "modern-saas", width);
      const navigation = page.getByRole("complementary", { name: "Dashboard navigation" });

      const arrangement = await page.evaluate(() => {
        const buttons = Array.from(document.querySelectorAll(".modern-reference-nav nav button"));
        return {
          lefts: new Set(buttons.map((button) => Math.round(button.getBoundingClientRect().left))).size,
          tops: new Set(buttons.map((button) => Math.round(button.getBoundingClientRect().top))).size,
        };
      });
      if (layout === "icon rail") {
        expect(arrangement.lefts, "the rail stacks the buttons in one column").toBe(1);
      } else {
        expect(arrangement.tops, "the top bar puts the buttons in one row").toBe(1);
      }

      for (const label of LABELS) {
        const button = navigation.getByRole("button", { exact: true, name: label });
        await expect(button).toBeVisible();
        const icon = button.locator(".fa-icon");
        await expect(icon, `the ${label} icon stays visible`).toBeVisible();
        const text = button.locator("span:not(.fa-icon)");
        expect(await text.evaluate((element) => element.getBoundingClientRect().width), `the ${label} label is visually hidden`).toBeLessThanOrEqual(1);
      }
    });
  }
});

test.describe("Web 2.0 search (K6)", () => {
  for (const width of [360, 390]) {
    test(`the search placeholder fits its field at ${width}px`, { tag: "@smoke" }, async ({ page }) => {
      await openDossier(page, "web20-gloss", width);

      const fit = await page.evaluate(async () => {
        const input = document.querySelector<HTMLInputElement>("#web20-search");
        if (!input) throw new Error("The Web 2.0 search field is missing");
        const field = getComputedStyle(input);
        const placeholder = getComputedStyle(input, "::placeholder");
        const font = `${placeholder.fontStyle} ${placeholder.fontWeight} ${placeholder.fontSize} ${placeholder.fontFamily}`;
        await document.fonts.load(font, input.placeholder);
        const context = document.createElement("canvas").getContext("2d");
        if (!context) throw new Error("No 2D canvas context");
        context.font = font;
        return {
          available: input.clientWidth - parseFloat(field.paddingLeft) - parseFloat(field.paddingRight),
          needed: context.measureText(input.placeholder).width,
          placeholder: input.placeholder,
        };
      });

      expect(fit.placeholder).not.toBe("");
      expect(fit.needed, `"${fit.placeholder}" needs ${fit.needed.toFixed(1)}px of ${fit.available}px`).toBeLessThanOrEqual(fit.available);
    });
  }
});
