import { describe, expect, it } from "vitest";

import {
  COMPLEXITY_LEVELS,
  COMPLEXITY_LEVEL_LABELS,
  CORE_EVALUATION_CRITERIA,
  CRITERION_LABELS,
  EVALUATION_LEVELS,
  EVALUATION_LEVEL_LABELS,
  evolutionDataset,
  normalizedResearchStyles,
  parseCompareQuery,
  type EvolutionPeriod,
  type ResearchStyle,
} from "../../domain/research";
import { APP_ROUTES, getEvolutionRoute } from "../../routing/routes";
import {
  COMPARE_TEASER,
  HISTORY_TEASER_LIMIT,
  STYLE_IMAGES,
  TEXTURE_ONLY_STYLES,
  type LandingMovementSource,
} from "./landingContent";
import { describeLevel, getCompareTeaser, getHistoryTeaser } from "./landingData";

const NOT_EVALUATED = { label: "Not evaluated", shape: "pending", tone: "missing" };

const QUALITATIVE_CRITERIA = CORE_EVALUATION_CRITERIA.filter(
  (criterion) => criterion !== "implementation-complexity",
);

/** Values on no evaluation scale: invented ones, and product-fit or Visual DNA levels stored by mistake. */
const UNKNOWN_LEVELS = ["pending-review", "average", "excellent", "very-low"];

function getRecord(id: string): ResearchStyle {
  const record = normalizedResearchStyles.find((style) => style.id === id);

  if (!record) {
    throw new Error(`Missing research record: ${id}`);
  }

  return record;
}

function movement(
  id: string,
  name: string,
  period: EvolutionPeriod,
  styleIds: readonly string[] = [],
): LandingMovementSource {
  return { id, name, styleIds, period };
}

describe("describeLevel", () => {
  it.each(QUALITATIVE_CRITERIA)(
    "gives every evaluation level of %s its shared label and its own shape",
    (criterion) => {
      const presentations = EVALUATION_LEVELS.map((level) => describeLevel(criterion, level));

      expect(presentations.map(({ label }) => label)).toEqual(
        EVALUATION_LEVELS.map((level) => EVALUATION_LEVEL_LABELS[level]),
      );
      expect(new Set(presentations.map(({ shape }) => shape)).size).toBe(EVALUATION_LEVELS.length);
    },
  );

  it("draws every implementation complexity level as neutral steps, since it describes cost", () => {
    expect(
      COMPLEXITY_LEVELS.map((level) => describeLevel("implementation-complexity", level)),
    ).toEqual(
      COMPLEXITY_LEVELS.map((level, index) => ({
        label: COMPLEXITY_LEVEL_LABELS[level],
        shape: "steps",
        tone: "neutral",
        steps: index + 1,
      })),
    );
  });

  it.each(CORE_EVALUATION_CRITERIA)("keeps missing %s research Not evaluated", (criterion) => {
    expect(describeLevel(criterion, undefined)).toEqual(NOT_EVALUATED);
    expect(describeLevel(criterion, "")).toEqual(NOT_EVALUATED);
    expect(describeLevel(criterion, "not-evaluated")).toEqual(NOT_EVALUATED);
  });

  it.each(CORE_EVALUATION_CRITERIA)("never presents an unknown %s value as Moderate", (criterion) => {
    const moderate = describeLevel("usability", "moderate");
    const unknownLevels =
      criterion === "implementation-complexity" ? UNKNOWN_LEVELS : [...UNKNOWN_LEVELS, "medium"];

    for (const value of unknownLevels) {
      const presentation = describeLevel(criterion, value);

      expect(presentation.label).not.toBe(moderate.label);
      expect(presentation.shape).not.toBe(moderate.shape);
      expect(presentation.tone).not.toBe(moderate.tone);
    }
  });

  it("keeps a missing record or evaluation Not evaluated in the compare teaser", () => {
    const modernSaas = getRecord("modern-saas");
    const withoutAccessibility = {
      ...modernSaas,
      evaluations: { ...modernSaas.evaluations, accessibility: undefined },
    } as unknown as ResearchStyle;
    const teaser = getCompareTeaser([withoutAccessibility]);
    const accessibilityRow = teaser.rows.find(({ criterion }) => criterion === "accessibility");

    expect(teaser.columns.map(({ name }) => name)).toEqual([
      modernSaas.name,
      COMPARE_TEASER.subjects[1].fallbackName,
    ]);
    expect(teaser.rows.map(({ levels }) => levels[1].level)).toEqual(
      CORE_EVALUATION_CRITERIA.map(() => NOT_EVALUATED),
    );
    expect(accessibilityRow?.levels[0].level).toEqual(NOT_EVALUATED);
  });
});

describe("getCompareTeaser", () => {
  const teaser = getCompareTeaser(normalizedResearchStyles);

  it("links to the canonical Compare URL for its two styles in a marketing landing", () => {
    const url = new URL(teaser.href, "https://research.test");
    const parsed = parseCompareQuery(
      url.search,
      new Set(normalizedResearchStyles.map(({ slug }) => slug)),
    );

    expect(teaser.href).toBe("/compare?styles=modern-saas,glassmorphism&context=marketing-landing");
    expect(url.pathname).toBe(APP_ROUTES.compare);
    expect(parsed.canonicalSearch).toBe(url.search);
    expect(parsed.selection).toEqual({
      styles: ["modern-saas", "glassmorphism"],
      rejections: [],
      ready: true,
    });
    expect(parsed.context).toBe(COMPARE_TEASER.context);
  });

  it("follows the core criterion order and reads each level from its own record", () => {
    const records = ["modern-saas", "glassmorphism"].map(getRecord);

    expect(teaser.columns.map(({ id, name }) => [id, name])).toEqual(
      records.map(({ id, name }) => [id, name]),
    );
    expect(teaser.rows.map(({ criterion }) => criterion)).toEqual(CORE_EVALUATION_CRITERIA);

    for (const row of teaser.rows) {
      expect(row.label).toBe(CRITERION_LABELS[row.criterion]);
      expect(row.levels).toEqual(
        records.map((record) => ({
          styleId: record.id,
          styleName: record.name,
          level: describeLevel(row.criterion, record.evaluations[row.criterion].level),
        })),
      );
    }
  });

  it("shows qualitative text only, never a number or a percentage", () => {
    const visibleText = [
      teaser.contextLabel,
      ...teaser.columns.flatMap(({ name, caption }) => [name, caption]),
      ...teaser.rows.flatMap(({ label, levels }) => [label, ...levels.map(({ level }) => level.label)]),
    ];

    expect(visibleText.filter((text) => /[\d%]/.test(text))).toEqual([]);
  });
});

describe("getHistoryTeaser", () => {
  it("sorts movements by start year, a closed movement before an ongoing one from the same year", () => {
    const teaser = getHistoryTeaser([
      movement("ongoing-2010", "Ongoing since 2010", { start: 2010, label: "2010+" }),
      movement("late", "Late", { start: 2021, label: "2021+" }),
      movement("closed-2010", "Closed by 2015", { start: 2010, end: 2015, label: "2010-2015" }),
      movement("early", "Early", { start: 2001, end: 2008, label: "2001-2008" }),
    ]);

    expect(teaser.items.map(({ id }) => id)).toEqual(["early", "closed-2010", "ongoing-2010", "late"]);
    expect(teaser.items[0]).toEqual({
      id: "early",
      name: "Early",
      periodLabel: "2001-2008",
      image: null,
      href: getEvolutionRoute("early"),
    });
    expect(teaser.title).toBe("From Early to Late.");
  });

  it("samples at most six movements across the whole range, keeping the first and the last", () => {
    const decade = Array.from({ length: 10 }, (_, index) => {
      const start = 2000 + index * 2;

      return movement(`movement-${start}`, `Movement ${start}`, { start, label: `${start}+` });
    });
    const sampled = getHistoryTeaser([...decade].reverse()).items.map(({ id }) =>
      decade.findIndex((item) => item.id === id),
    );
    const gaps = sampled.slice(1).map((index, position) => index - sampled[position]);
    const evenSpacing = Math.ceil((decade.length - 1) / (HISTORY_TEASER_LIMIT - 1));

    expect(HISTORY_TEASER_LIMIT).toBe(6);
    expect(sampled).toHaveLength(HISTORY_TEASER_LIMIT);
    expect(sampled[0]).toBe(0);
    expect(sampled[sampled.length - 1]).toBe(decade.length - 1);
    expect(gaps.filter((gap) => gap < 1 || gap > evenSpacing)).toEqual([]);
    expect(getHistoryTeaser(decade.slice(0, 4)).items.map(({ id }) => id)).toEqual(
      decade.slice(0, 4).map(({ id }) => id),
    );
  });

  it("samples the evolution dataset from its earliest movement to its latest", () => {
    const { movements } = evolutionDataset;
    const teaser = getHistoryTeaser(movements);
    const starts = movements.map(({ period }) => period.start);
    const startOf = (id: string) => movements.find((item) => item.id === id)?.period.start;

    expect(teaser.items).toHaveLength(Math.min(HISTORY_TEASER_LIMIT, movements.length));
    expect(startOf(teaser.items[0].id)).toBe(Math.min(...starts));
    expect(startOf(teaser.items[teaser.items.length - 1].id)).toBe(Math.max(...starts));
  });

  it("falls back to a general title when the dataset is empty or holds one movement", () => {
    const fallbackTitle = "Follow interface movements over time.";
    const single = getHistoryTeaser([
      movement("only", "Only movement", { start: 2010, label: "2010+" }),
    ]);

    expect(getHistoryTeaser([])).toEqual({ items: [], title: fallbackTitle });
    expect(single.items.map(({ id }) => id)).toEqual(["only"]);
    expect(single.title).toBe(fallbackTitle);
  });

  it("keeps the placeholder for a movement whose only style has a texture-only asset", () => {
    const textureOnlyStyles = Array.from(TEXTURE_ONLY_STYLES);

    expect(textureOnlyStyles.length).toBeGreaterThan(0);
    expect(TEXTURE_ONLY_STYLES.has("flat-design")).toBe(false);

    for (const styleId of textureOnlyStyles) {
      const teaser = getHistoryTeaser([
        movement("texture", "Texture only", { start: 2000, end: 2013, label: "2000-2013" }, [styleId]),
        movement(
          "texture-and-interface",
          "Texture and interface",
          { start: 2010, label: "2010+" },
          [styleId, "flat-design"],
        ),
      ]);

      expect(STYLE_IMAGES[styleId]).toBeDefined();
      expect(teaser.items.map(({ image }) => image)).toEqual([null, STYLE_IMAGES["flat-design"]]);
    }
  });
});
