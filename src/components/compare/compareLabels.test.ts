import { describe, expect, it } from "vitest";

import { normalizedResearchStyles } from "../../domain/research/catalog";
import { formatChipName, formatStyleName } from "./compareLabels";

const SOFT_HYPHEN = String.fromCharCode(0xad);
const NO_BREAK_SPACE = String.fromCharCode(0xa0);

describe("Compare chip names", () => {
  it("offers a break before morphism inside a one-word name", () => {
    expect(formatChipName("Glassmorphism")).toBe(`Glass${SOFT_HYPHEN}morphism`);
    expect(formatChipName("Neumorphism")).toBe(`Neu${SOFT_HYPHEN}morphism`);
  });

  it("keeps the slash on the first line of a morphism name", () => {
    expect(formatChipName("Skeuomorphism / Realistic UI")).toBe(
      `Skeuo${SOFT_HYPHEN}morphism${NO_BREAK_SPACE}/ Realistic UI`,
    );
    expect(formatChipName("Claymorphism / Soft 3D")).toBe(
      `Clay${SOFT_HYPHEN}morphism${NO_BREAK_SPACE}/ Soft 3D`,
    );
  });

  it("adds no soft hyphen where morphism starts a word or stands alone", () => {
    expect(formatChipName("morphism")).toBe("morphism");
    expect(formatChipName("Glass morphism")).toBe("Glass morphism");
    expect(formatChipName("Glass-morphism")).toBe("Glass-morphism");
  });

  it("leaves names without morphism unchanged apart from the slash", () => {
    expect(formatChipName("Modern SaaS")).toBe("Modern SaaS");
    expect(formatChipName("Neo-brutalism")).toBe("Neo-brutalism");
    expect(formatChipName("Minimal / Clean")).toBe(`Minimal${NO_BREAK_SPACE}/ Clean`);
  });

  it("offers one break for each morphism inside a word", () => {
    expect(formatChipName("Glassmorphism meets Claymorphism")).toBe(
      `Glass${SOFT_HYPHEN}morphism meets Clay${SOFT_HYPHEN}morphism`,
    );
  });

  it("changes no visible text in any catalog name and breaks only between a letter and morphism", () => {
    normalizedResearchStyles.forEach(({ name }) => {
      const chip = formatChipName(name);
      const parts = chip.split(SOFT_HYPHEN);

      expect(parts.join("")).toBe(formatStyleName(name));
      expect(parts.join("").split(NO_BREAK_SPACE).join(" ")).toBe(name);
      expect(parts.length > 1).toBe(name.includes("morphism"));
      parts.slice(1).forEach((part) => {
        expect(part.startsWith("morphism")).toBe(true);
      });
      parts.slice(0, -1).forEach((part) => {
        expect(part).toMatch(/[A-Za-z]$/);
      });
    });
  });
});
