/**
 * Sentence check for the layout redesign (docs/plans/261204-1503-ui-layout-redesign,
 * phase 9): every research string a record holds must be in the rendered DOM of
 * its page, folded read-all blocks and closed disclosures included. A layout
 * may move a sentence; it may never drop one.
 *
 * The strings come from the research records themselves (loaded through Vite),
 * so the check follows the data, not a frozen list.
 *
 * Usage (against `vite preview` of the build under test):
 *   node e2e/metrics/sentence-check.mjs --base http://127.0.0.1:4174 [--out <file.json>]
 * Exit code 1 when any string is missing.
 */
import fs from "node:fs";
import { chromium } from "playwright";
import { createServer } from "vite";

const args = Object.fromEntries(process.argv.slice(2).reduce((pairs, value, index, all) => {
  if (value.startsWith("--")) pairs.push([value.slice(2), all[index + 1]]);
  return pairs;
}, []));
const BASE = args.base ?? "http://127.0.0.1:4174";

const vite = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
const research = await vite.ssrLoadModule("/src/domain/research/index.ts");
await vite.close();

const normalize = (text) => text.replace(/\s+/g, " ").trim();
const unique = (strings) => [...new Set(strings.filter((text) => typeof text === "string" && text.trim()).map(normalize))];

/** Every string of a style record a reader can be shown. */
function dossierStrings(style) {
  const strings = [style.definition.text, ...style.principles.map(({ text }) => text), ...style.distinguishingSignals.map(({ text }) => text)];
  for (const dimension of research.VISUAL_DNA_DIMENSIONS) strings.push(style.visualDNA[dimension].reason);
  const evaluations = [
    ...research.CORE_EVALUATION_CRITERIA.map((criterion) => style.evaluations[criterion]),
    ...research.EXTENDED_EVALUATION_CRITERIA.map((criterion) => style.extendedEvaluations[criterion]),
  ];
  for (const item of [...evaluations, ...style.productFit]) strings.push(item.reason, ...item.strengths, ...item.risks, ...item.conditions);
  for (const relationship of style.relationships.filter(({ sourceStyleId }) => sourceStyleId === style.id)) strings.push(relationship.explanation);
  for (const source of style.sources) strings.push(source.title, source.notes, ...(source.limitations ?? []));
  for (const claim of style.claims) if (style.sources.some(({ id }) => claim.sourceIds.includes(id))) strings.push(claim.statement);
  return unique(strings);
}

function evolutionStrings(dataset) {
  const strings = [];
  for (const movement of dataset.movements) {
    strings.push(movement.name, movement.impact, movement.context, ...movement.characteristics, ...movement.limitations, movement.attribution.interpretationNote);
  }
  for (const transition of dataset.transitions) {
    strings.push(transition.name, transition.explanation, ...transition.drivers, transition.attribution.interpretationNote);
  }
  for (const source of dataset.sources) strings.push(source.title, source.notes, ...(source.limitations ?? []));
  return unique(strings);
}

function methodologyStrings() {
  const strings = [];
  for (const [name, value] of Object.entries(research)) {
    if (!name.startsWith("METHODOLOGY_") || !Array.isArray(value)) continue;
    for (const item of value) {
      if (!item || typeof item !== "object") continue;
      for (const field of ["label", "meaning", "note", "title", "detail", "description", "output", "question", "example"]) {
        strings.push(item[field]);
      }
    }
  }
  return unique(strings);
}

const pages = [
  ...research.normalizedResearchStyles.map((style) => ({ path: `/styles/${style.slug}`, strings: dossierStrings(style) })),
  { path: "/evolution", strings: evolutionStrings(research.evolutionDataset) },
  { path: "/methodology", strings: methodologyStrings() },
];

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const report = { base: BASE, measuredAt: new Date().toISOString(), pages: {} };
let missingTotal = 0;
let stringTotal = 0;

for (const { path, strings } of pages) {
  await page.goto(BASE + path, { waitUntil: "networkidle" });
  // textContent includes folded (hidden, until-found) blocks and closed disclosures.
  const text = normalize(await page.evaluate(() => document.body.textContent ?? ""));
  const missing = strings.filter((string) => !text.includes(string));
  report.pages[path] = { strings: strings.length, missing };
  stringTotal += strings.length;
  missingTotal += missing.length;
  console.log(`${path.padEnd(32)} ${String(strings.length).padStart(4)} strings, ${missing.length} missing`);
}

await browser.close();
console.log(`TOTAL ${stringTotal} strings, ${missingTotal} missing`);
if (args.out) fs.writeFileSync(args.out, `${JSON.stringify(report, null, 2)}\n`);
process.exitCode = missingTotal > 0 ? 1 : 0;
