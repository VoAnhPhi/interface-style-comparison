import { describe, expect, it } from "vitest";

import { designStyles } from "../../data/designStyles";
import { normalizedResearchStyles } from "./catalog";
import { DEFAULT_EXPLORER_FILTERS, filterResearchStyles } from "./explorer";

const tagTextByStyleId = new Map(designStyles.map(({ id, tags }) => [id, tags.join(" ")]));

/** Searches the way the Explorer does: normalized record text plus the legacy catalog tags. */
function search(query: string): string[] {
  return filterResearchStyles(
    normalizedResearchStyles,
    { ...DEFAULT_EXPLORER_FILTERS, query },
    ({ id }) => tagTextByStyleId.get(id) ?? "",
  ).map(({ id }) => id);
}

const PAIR_WORDS = [
  "glass",
  "blur",
  "dashboard",
  "contrast",
  "shadow",
  "flat",
  "depth",
  "dense",
  "table",
  "gloss",
  "experimental",
  "landing",
];

const WORD_PAIRS = PAIR_WORDS.flatMap((first, index) =>
  PAIR_WORDS.slice(index + 1).map((second) => [first, second] as const));

describe("Spec 3 Explorer search", () => {
  describe("alias queries", () => {
    it.each([
      ["neubrutalism", "neo-brutalism"],
      ["magazine-layout", "editorial-portfolio"],
      ["back-office", "enterprise-admin"],
      ["material-design", "material-fluent"],
      ["soft-ui", "neumorphism"],
      ["metro", "flat-design"],
    ])("%s returns only %s", (query, styleId) => {
      expect(search(query)).toEqual([styleId]);
    });

    // Neumorphism's definition describes its "subtle skeuomorphic depth", and definitions are searchable.
    it("skeuomorph returns skeuomorphism and neumorphism, whose definition names skeuomorphic depth", () => {
      expect([...search("skeuomorph")].sort()).toEqual(["neumorphism", "skeuomorphism"]);
    });
  });

  describe("glass vocabulary", () => {
    it.each(["frosted-glass", "backdrop blur"])("%s matches only glassmorphism across all searchable text", (query) => {
      expect(search(query)).toEqual(["glassmorphism"]);
    });
  });

  describe("multi-word queries", () => {
    it("returns only the records that match every word of the query", () => {
      const outcomes = WORD_PAIRS.map(([first, second]) => {
        const firstIds = search(first);
        const secondIds = search(second);
        const both = firstIds.filter((id) => secondIds.includes(id));

        expect(search(`${first} ${second}`), `${first} ${second}`).toEqual(both);
        return { both: both.length, either: new Set([...firstIds, ...secondIds]).size };
      });

      // The word list must exercise both a narrowing match and an empty intersection.
      expect(outcomes.some(({ both, either }) => both > 0 && either > both)).toBe(true);
      expect(outcomes.some(({ both, either }) => both === 0 && either > 0)).toBe(true);
    });

    it("ignores word order, letter case, and extra whitespace", () => {
      for (const [first, second] of WORD_PAIRS) {
        expect(search(`  ${second.toUpperCase()}\t ${first}  `), `${second} ${first}`)
          .toEqual(search(`${first} ${second}`));
      }
    });

    it("matches words that come from different fields of the same record", () => {
      for (const style of normalizedResearchStyles) {
        const [alias] = style.aliases;
        const [characteristicWord] = style.characteristics[0]?.split(/\s+/) ?? [];

        expect(alias, `${style.id} alias`).toBeTruthy();
        expect(characteristicWord, `${style.id} characteristic`).toBeTruthy();
        expect(search(`${alias} ${characteristicWord}`)).toContain(style.id);
      }
    });
  });
});
