// Captures each style's own dossier renderer (the first scene under "Visual
// reference") as the card thumbnail used by the landing strip and the
// Explorer gallery. Rerun it after a renderer changes.
//
// Usage: start the dev server (npm run dev), then
//   node scripts/capture-style-thumbnails.mjs [baseUrl]
// Output: public/style-assets/thumbnails/<slug>.webp, 800x600, captured at a
// 1920px viewport so every renderer shows its desktop composition.
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const BASE_URL = process.argv[2] ?? "http://127.0.0.1:5199";
const OUT_DIR = path.resolve("public/style-assets/thumbnails");
const VIEWPORT = { width: 1920, height: 1080 };
const OUTPUT_WIDTH = 800;
const ASPECT = 3 / 4;

const SLUGS = [
  "modern-saas",
  "minimal-clean",
  "enterprise-admin",
  "editorial-portfolio",
  "glassmorphism",
  "neo-brutalism",
  "material-fluent",
  "neumorphism",
  "flat-design",
  "skeuomorphism",
  "claymorphism",
  "dark-futuristic",
  "web20-gloss",
  "ibm-carbon",
  "apple-hig",
];

// Where the renderer's first section is not the scene: a variant switcher sits
// above the Neo-brutalism poster.
const SCENE_SELECTORS = {
  "neo-brutalism": ".brutal-poster",
};

fs.mkdirSync(OUT_DIR, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: VIEWPORT, deviceScaleFactor: 2, reducedMotion: "reduce" });

for (const slug of SLUGS) {
  await page.goto(`${BASE_URL}/styles/${slug}`, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);

  // The renderer is the element right after the "Visual reference" intro; its first section is the scene.
  const box = await page.evaluate(({ selector, aspect }) => {
    const root = document.querySelector(".dossier-reference-intro")?.nextElementSibling;
    if (!root) return null;
    const scene = selector
      ? root.querySelector(selector)
      : root.matches("section")
        ? root
        : (root.querySelector(":scope > section") ?? root);
    if (!scene) return null;
    // Sticky page chrome would otherwise paint over the top of the scene.
    for (const element of document.querySelectorAll("body *")) {
      if (scene.contains(element)) continue;
      const { position } = getComputedStyle(element);
      if (position === "sticky" || position === "fixed") element.style.visibility = "hidden";
    }
    scene.scrollIntoView({ block: "start" });
    const rect = scene.getBoundingClientRect();
    // The scene ends at the renderer's end or where the dossier reference text (strengths, risks) starts.
    const reference = [...document.querySelectorAll(".dossier-content")].find(
      (element) => element.getBoundingClientRect().top >= rect.top,
    );
    const rootBottom = root.getBoundingClientRect().bottom;
    const end = Math.min(rootBottom, reference ? reference.getBoundingClientRect().top : rootBottom);
    // A 4:3 window from the top of the scene. It may span several renderer
    // sections, but it ends at the bottom of the last one that fits whole, so
    // no half-cut heading of the next section shows at the card's lower edge.
    // A single section taller than the window is cropped inside itself.
    const windowBottom = Math.min(end, rect.top + rect.width * aspect);
    const fittingBottoms = [...root.children]
      .map((child) => child.getBoundingClientRect())
      .filter((box) => box.top >= rect.top && box.bottom <= windowBottom)
      .map((box) => box.bottom);
    const nextStartsInside = [...root.children].some((child) => {
      const box = child.getBoundingClientRect();
      return box.top > rect.top && box.top < windowBottom && box.bottom > windowBottom;
    });
    const bottom = nextStartsInside && fittingBottoms.length ? Math.max(...fittingBottoms) : windowBottom;
    return { x: rect.left + scrollX, y: rect.top + scrollY, width: rect.width, height: bottom - rect.top };
  }, { selector: SCENE_SELECTORS[slug] ?? null, aspect: ASPECT });
  if (!box) throw new Error(`${slug}: no renderer found after .dossier-reference-intro`);

  // Let lazy images in the scene load before the capture.
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(300);

  // A 4:3 window from the top of the scene; a shorter scene is centred on its own background colour.
  const clip = { x: box.x, y: box.y, width: box.width, height: box.height };
  const png = await page.screenshot({ clip, fullPage: true });

  // Chromium encodes WebP through a canvas, so the script needs no image library.
  const webp = await page.evaluate(
    async ({ data, width, aspect }) => {
      const bitmap = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob());
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = Math.round(width * aspect);
      const context = canvas.getContext("2d");
      const drawnHeight = Math.round((bitmap.height / bitmap.width) * width);
      // Fill with the scene's bottom-left pixel so the letterbox reads as part of the surface.
      context.drawImage(bitmap, 2, bitmap.height - 3, 1, 1, 0, 0, canvas.width, canvas.height);
      context.imageSmoothingQuality = "high";
      context.drawImage(bitmap, 0, Math.round((canvas.height - drawnHeight) / 2), width, drawnHeight);
      return { url: canvas.toDataURL("image/webp", 0.86), width: canvas.width, height: canvas.height };
    },
    { data: png.toString("base64"), width: OUTPUT_WIDTH, aspect: ASPECT },
  );

  fs.writeFileSync(path.join(OUT_DIR, `${slug}.webp`), Buffer.from(webp.url.split(",")[1], "base64"));
  console.log(`${slug} ${webp.width}x${webp.height}`);
}

await browser.close();
