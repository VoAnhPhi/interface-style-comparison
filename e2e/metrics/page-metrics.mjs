#!/usr/bin/env node
/*
 * Page reading metrics for the layout redesign
 * (docs/plans/261204-1503-ui-layout-redesign). Every before/after in that plan
 * uses this script, so a number in one phase compares with the baseline.
 *
 * Usage (against a running server, normally `npx vite preview`):
 *   node e2e/metrics/page-metrics.mjs --base http://127.0.0.1:4174 --out <file.json> [--widths 1440,375]
 *
 * Measured per route and width, at a 900px-tall viewport for 1440 and 667px
 * for phone widths, reduced motion on, every disclosure closed:
 * - screens: document height / viewport height
 * - allWords: visible words in <main> (renderers and specimens included)
 * - researchWords: the same without renderer scenes and specimens
 * - firstScreenWords: researchWords whose element starts in the first viewport
 * - headings: h1-h4 in <main>; disclosures: visible <summary> elements;
 *   badgeRows: summaries that hold a level badge
 * - frameDepth: most bordered or shadowed boxes (wider than 120px) around one
 *   leaf element, outside renderers and specimens
 * - readingSizes: share of reading words (p, li, dd, td) per font size
 * - wideLineShare: share of reading words in lines over 80 characters
 * - reasonClicks: closed disclosures inside the page's reason area (dossier
 *   evaluation, Compare criteria, Finder results): clicks to read every reason
 * - wordsPerOpen: average words revealed by opening one disclosure (up to 40 sampled)
 * - demoScreen: on a dossier, the screen (0-based, fractional) where the live
 *   demo (Visual reference) starts
 */
import { writeFileSync } from "node:fs";
import { chromium } from "playwright";

const args = Object.fromEntries(process.argv.slice(2).reduce((pairs, value, index, all) => {
  if (value.startsWith("--")) pairs.push([value.slice(2), all[index + 1]]);
  return pairs;
}, []));
const BASE = (args.base ?? "http://127.0.0.1:4174").replace(/\/$/, "");
const OUT = args.out;
const WIDTHS = (args.widths ?? "1440,375").split(",").map(Number);
const HEIGHT = (width) => (width >= 1024 ? 900 : 667);

const FIXED_ROUTES = [
  ["landing", "/"],
  ["styles", "/styles"],
  ["finder", "/finder?product=dashboard-admin&usage=frequent-daily-use,long-session,data-heavy,task-heavy&priorities=accessibility,information-density,scalability&constraints=data-heavy"],
  ["compare", "/compare?styles=modern-saas,minimal-clean,enterprise-admin&context=dashboard-admin"],
  ["evolution", "/evolution"],
  ["methodology", "/methodology"],
  ["notfound", "/no-such-page"],
];

const REASON_AREAS = {
  dossier: "[id$='-evaluation']",
  compare: "#criteria",
  finder: ".fnd-results",
};

/** Runs in the page. */
function measure({ reasonArea }) {
  const main = document.querySelector("main") ?? document.body;
  const vh = innerHeight;
  const countWords = (text) => (text.match(/[\p{L}\p{N}][\p{L}\p{N}'’.-]*/gu) ?? []).length;
  const visible = (el) => el.checkVisibility({ visibilityProperty: true, opacityProperty: true });
  const hidden = (el) => el.closest("[class*=visually-hidden], .sr-only, [class*=-sr]");
  // Inside a dossier only these blocks are research text; the rest is the renderer.
  const research = (el) => {
    if (el.closest("[class*=specimen]")) return false;
    const panel = el.closest(".dossier-panel");
    if (!panel) return true;
    return Boolean(el.closest(".dossier-header, .dossier-glance, .dossier-tabs, .normalized-dossier, .dossier-reference-intro"));
  };

  let allWords = 0;
  let researchWords = 0;
  let firstScreenWords = 0;
  const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const el = node.parentElement;
    if (!el || hidden(el) || !visible(el)) continue;
    const words = countWords(node.nodeValue);
    if (!words) continue;
    allWords += words;
    if (!research(el)) continue;
    researchWords += words;
    if (el.getBoundingClientRect().top + scrollY < vh) firstScreenWords += words;
  }

  const summaries = [...main.querySelectorAll("summary")].filter(visible);
  const isFrame = (el) => {
    const style = getComputedStyle(el);
    const sides = ["Top", "Right", "Bottom", "Left"].filter((side) =>
      parseFloat(style[`border${side}Width`]) > 0 && style[`border${side}Style`] !== "none").length;
    return (sides >= 3 || style.boxShadow !== "none") && el.getBoundingClientRect().width > 120;
  };
  let frameDepth = 0;
  for (const el of main.querySelectorAll("*")) {
    if (el.children.length || !visible(el) || !research(el)) continue;
    let depth = 0;
    for (let up = el; up && up !== main; up = up.parentElement) if (isFrame(up)) depth += 1;
    frameDepth = Math.max(frameDepth, depth);
  }

  const bySize = new Map();
  let readingWords = 0;
  let wideWords = 0;
  const canvas = document.createElement("canvas").getContext("2d");
  for (const el of main.querySelectorAll("p, li, dd, td")) {
    if (!visible(el) || !research(el) || hidden(el) || el.querySelector("p, li")) continue;
    const words = countWords(el.innerText);
    if (words < 6) continue;
    const style = getComputedStyle(el);
    bySize.set(style.fontSize, (bySize.get(style.fontSize) ?? 0) + words);
    readingWords += words;
    canvas.font = `${style.fontSize} ${style.fontFamily}`;
    if (el.clientWidth / canvas.measureText("0").width > 80) wideWords += words;
  }
  const share = (n) => (readingWords ? Math.round((100 * n) / readingWords) : 0);

  const area = reasonArea ? document.querySelector(reasonArea) : null;
  const reasonClicks = area ? [...area.querySelectorAll("details:not([open])")].filter(visible).length : null;

  const demo = document.querySelector(".dossier-reference-intro");
  const demoScreen = demo ? +((demo.getBoundingClientRect().top + scrollY) / vh).toFixed(1) : null;

  return {
    screens: +(document.documentElement.scrollHeight / vh).toFixed(1),
    demoScreen,
    allWords,
    researchWords,
    firstScreenWords,
    headings: main.querySelectorAll("h1, h2, h3, h4").length,
    disclosures: summaries.length,
    badgeRows: summaries.filter((s) => s.querySelector(".cmp-level, [class*=level-], [class*=badge]")).length,
    frameDepth,
    readingSizes: Object.fromEntries([...bySize].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([size, n]) => [size, share(n)])),
    wideLineShare: share(wideWords),
    reasonClicks,
  };
}

/** Runs in the page: opens each closed disclosure alone and counts the words it reveals. */
async function wordsPerOpen() {
  const main = document.querySelector("main") ?? document.body;
  const countWords = (text) => (text.match(/[\p{L}\p{N}][\p{L}\p{N}'’.-]*/gu) ?? []).length;
  const closed = [...main.querySelectorAll("details:not([open])")].filter((d) => d.checkVisibility()).slice(0, 40);
  if (!closed.length) return null;
  let total = 0;
  for (const details of closed) {
    details.open = true;
    const body = [...details.children].filter((child) => child.tagName !== "SUMMARY");
    total += body.reduce((sum, child) => sum + countWords(child.innerText ?? ""), 0);
    details.open = false;
  }
  return Math.round(total / closed.length);
}

const browser = await chromium.launch();
const results = { base: BASE, measuredAt: new Date().toISOString(), widths: WIDTHS, pages: {} };

const probe = await browser.newPage();
await probe.goto(`${BASE}/styles`, { waitUntil: "networkidle" });
const slugs = await probe.evaluate(() =>
  [...new Set([...document.querySelectorAll('a[href^="/styles/"]')].map((a) => new URL(a.href).pathname.split("/")[2]))]);
await probe.close();
const routes = [...FIXED_ROUTES, ...slugs.map((slug) => [`dossier:${slug}`, `/styles/${slug}`])];

for (const [name, path] of routes) {
  for (const width of WIDTHS) {
    const context = await browser.newContext({ viewport: { width, height: HEIGHT(width) }, reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto(BASE + path, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(400);
    const kind = name.split(":")[0];
    const metrics = await page.evaluate(measure, { reasonArea: REASON_AREAS[kind] ?? null });
    metrics.wordsPerOpen = await page.evaluate(wordsPerOpen);
    results.pages[`${name}@${width}`] = { path, ...metrics };
    console.log(`${name}@${width}`.padEnd(34), JSON.stringify(metrics));
    await context.close();
  }
}

await browser.close();
if (OUT) writeFileSync(OUT, `${JSON.stringify(results, null, 1)}\n`);
