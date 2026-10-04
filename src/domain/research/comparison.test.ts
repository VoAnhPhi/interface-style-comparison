import { describe, expect, it } from "vitest";

import { normalizedResearchStyles } from "./catalog";
import {
  COMPARE_MAX_STYLES,
  COMPARE_MIN_STYLES,
  DEFAULT_COMPARISON_CONTEXT,
  parseCompareQuery,
  serializeCompareQuery,
  toggleCompareStyle,
} from "./comparison";
import { COMPARISON_CONTEXTS } from "./vocabulary";

const VALID_SLUGS: ReadonlySet<string> = new Set(
  normalizedResearchStyles.map(({ slug }) => slug),
);

function parse(search: string) {
  return parseCompareQuery(search, VALID_SLUGS);
}

describe("Compare query parsing", () => {
  it("reads a comma list and a product context in the canonical shape", () => {
    expect(parse("?styles=modern-saas,minimal-clean&context=dashboard-admin")).toEqual({
      selection: {
        styles: ["modern-saas", "minimal-clean"],
        rejections: [],
        ready: true,
      },
      context: "dashboard-admin",
      rejectedContext: null,
      canonicalSearch: "?styles=modern-saas,minimal-clean&context=dashboard-admin",
    });
  });

  it("removes a repeated slug and records it as a duplicate", () => {
    const parsed = parse("?styles=modern-saas,minimal-clean,modern-saas");

    expect(parsed.selection.styles).toEqual(["modern-saas", "minimal-clean"]);
    expect(parsed.selection.rejections).toEqual([
      { slug: "modern-saas", reason: "duplicate" },
    ]);
    expect(parsed.canonicalSearch).toBe("?styles=modern-saas,minimal-clean");
  });

  it("removes slugs outside the catalog and records them as invalid", () => {
    const parsed = parse("?styles=modern-saas,mobile-app,minimal-clean");

    expect(parsed.selection.styles).toEqual(["modern-saas", "minimal-clean"]);
    expect(parsed.selection.rejections).toEqual([
      { slug: "mobile-app", reason: "invalid" },
    ]);
    expect(parsed.canonicalSearch).toBe("?styles=modern-saas,minimal-clean");
  });

  it("keeps the first three valid directions and records the rest as over the limit", () => {
    const parsed = parse(
      "?styles=modern-saas,minimal-clean,glassmorphism,flat-design,neumorphism",
    );

    expect(parsed.selection.styles).toEqual(["modern-saas", "minimal-clean", "glassmorphism"]);
    expect(parsed.selection.rejections).toEqual([
      { slug: "flat-design", reason: "over-limit" },
      { slug: "neumorphism", reason: "over-limit" },
    ]);
    expect(parsed.canonicalSearch).toBe("?styles=modern-saas,minimal-clean,glassmorphism");
  });

  it("does not count invalid or repeated slugs toward the three-direction limit", () => {
    const parsed = parse(
      "?styles=unknown-style,modern-saas,modern-saas,minimal-clean,glassmorphism",
    );

    expect(parsed.selection.styles).toEqual(["modern-saas", "minimal-clean", "glassmorphism"]);
    expect(parsed.selection.rejections).toEqual([
      { slug: "unknown-style", reason: "invalid" },
      { slug: "modern-saas", reason: "duplicate" },
    ]);
  });

  it("matches slugs in any case and removes repeats that differ only in case", () => {
    const parsed = parse("?styles=Modern-SaaS,MINIMAL-CLEAN,modern-saas");

    expect(parsed.selection.styles).toEqual(["modern-saas", "minimal-clean"]);
    expect(parsed.selection.rejections).toEqual([
      { slug: "modern-saas", reason: "duplicate" },
    ]);
    expect(parsed.canonicalSearch).toBe("?styles=modern-saas,minimal-clean");
  });

  it("trims whitespace around each slug", () => {
    expect(parse("?styles=%20modern-saas%20,+minimal-clean").selection).toEqual({
      styles: ["modern-saas", "minimal-clean"],
      rejections: [],
      ready: true,
    });
  });

  it("skips empty segments without reporting them", () => {
    expect(parse("?styles=,modern-saas,,minimal-clean,").selection).toEqual({
      styles: ["modern-saas", "minimal-clean"],
      rejections: [],
      ready: true,
    });
    expect(parse("?styles=,,").selection).toEqual({
      styles: [],
      rejections: [],
      ready: false,
    });
  });

  it("merges repeated styles parameters in the order they appear", () => {
    const parsed = parse("?styles=modern-saas&styles=minimal-clean,glassmorphism");

    expect(parsed.selection.styles).toEqual(["modern-saas", "minimal-clean", "glassmorphism"]);
    expect(parsed.canonicalSearch).toBe("?styles=modern-saas,minimal-clean,glassmorphism");
  });

  it("splits an encoded comma and writes it back as a literal comma", () => {
    const parsed = parse("?styles=modern-saas%2Cminimal-clean");

    expect(parsed.selection.styles).toEqual(["modern-saas", "minimal-clean"]);
    expect(parsed.canonicalSearch).toBe("?styles=modern-saas,minimal-clean");
  });

  it.each([
    ["missing", "?styles=modern-saas,minimal-clean"],
    ["empty", "?styles=modern-saas,minimal-clean&context="],
    ["blank", "?styles=modern-saas,minimal-clean&context=%20%20"],
  ])("falls back to general without reporting anything when the context is %s", (_, search) => {
    const parsed = parse(search);

    expect(parsed.context).toBe(DEFAULT_COMPARISON_CONTEXT);
    expect(parsed.context).toBe("general");
    expect(parsed.rejectedContext).toBeNull();
    expect(parsed.canonicalSearch).toBe("?styles=modern-saas,minimal-clean");
  });

  it("falls back to general for an unsupported context and reports the value as written", () => {
    const parsed = parse("?styles=modern-saas,minimal-clean&context=Native-Mobile");

    expect(parsed.context).toBe("general");
    expect(parsed.rejectedContext).toBe("Native-Mobile");
    expect(parsed.canonicalSearch).toBe("?styles=modern-saas,minimal-clean");
  });

  it("accepts General in any case and leaves it out of the canonical URL", () => {
    const parsed = parse("?styles=modern-saas,minimal-clean&context=General");

    expect(parsed.context).toBe("general");
    expect(parsed.rejectedContext).toBeNull();
    expect(parsed.canonicalSearch).toBe("?styles=modern-saas,minimal-clean");
  });

  it("reads a product context in any case and with surrounding whitespace", () => {
    const parsed = parse("?context=%20Dashboard-Admin%20");

    expect(parsed.context).toBe("dashboard-admin");
    expect(parsed.rejectedContext).toBeNull();
    expect(parsed.canonicalSearch).toBe("?context=dashboard-admin");
  });

  it("uses the first context when the parameter repeats", () => {
    expect(parse("?context=portfolio&context=ecommerce").context).toBe("portfolio");
  });

  it("marks a selection below two directions as not ready", () => {
    expect(parse("")).toEqual({
      selection: { styles: [], rejections: [], ready: false },
      context: "general",
      rejectedContext: null,
      canonicalSearch: "",
    });
    expect(parse("?styles=modern-saas").selection).toEqual({
      styles: ["modern-saas"],
      rejections: [],
      ready: false,
    });
  });

  it("treats malformed percent-encoding as invalid input instead of throwing", () => {
    const parsed = parse("?styles=%E0%A4%A,modern-saas&context=%ZZ");

    expect(parsed.selection.styles).toEqual(["modern-saas"]);
    expect(parsed.selection.rejections.map(({ reason }) => reason)).toEqual(["invalid"]);
    expect(parsed.context).toBe("general");
    expect(parsed.rejectedContext).toBe("%ZZ");
    expect(parsed.canonicalSearch).toBe("?styles=modern-saas");
  });
});

describe("Compare query serialization", () => {
  it("writes nothing for an empty selection in the general context", () => {
    expect(serializeCompareQuery({ styles: [], context: "general" })).toBe("");
  });

  it("writes literal commas and leaves the general context out", () => {
    expect(
      serializeCompareQuery({ styles: ["modern-saas", "minimal-clean"], context: "general" }),
    ).toBe("?styles=modern-saas,minimal-clean");
  });

  it("writes the styles before a product context", () => {
    expect(
      serializeCompareQuery({
        styles: ["modern-saas", "minimal-clean"],
        context: "dashboard-admin",
      }),
    ).toBe("?styles=modern-saas,minimal-clean&context=dashboard-admin");
  });

  it("keeps the selection order", () => {
    expect(
      serializeCompareQuery({
        styles: ["glassmorphism", "modern-saas", "flat-design"],
        context: "general",
      }),
    ).toBe("?styles=glassmorphism,modern-saas,flat-design");
  });

  it("writes a product context on its own when nothing is selected", () => {
    expect(serializeCompareQuery({ styles: [], context: "portfolio" })).toBe("?context=portfolio");
  });

  it("parses every serialized state back to the same state and the same URL", () => {
    const selections = [
      [],
      ["modern-saas"],
      ["modern-saas", "minimal-clean"],
      ["web20-gloss", "skeuomorphism", "flat-design"],
    ];

    for (const context of COMPARISON_CONTEXTS) {
      for (const styles of selections) {
        const search = serializeCompareQuery({ styles, context });
        const parsed = parse(search);

        expect(parsed.selection.styles).toEqual(styles);
        expect(parsed.selection.rejections).toEqual([]);
        expect(parsed.context).toBe(context);
        expect(parsed.rejectedContext).toBeNull();
        expect(parsed.canonicalSearch).toBe(search);
      }
    }
  });

  it.each([
    "?styles=Modern-SaaS,%20minimal-clean,,&styles=glassmorphism&styles=flat-design&context=Portfolio",
    "?styles=modern-saas,modern-saas,unknown-style,glassmorphism,neumorphism,flat-design&context=nope",
    "?styles=modern-saas%2Cminimal-clean&context=General",
    "?context=%20ECOMMERCE%20",
    "?styles=,,&context=",
  ])("normalizes %s to a canonical URL that parses without further changes", (search) => {
    const canonical = parse(search).canonicalSearch;
    const reparsed = parse(canonical);

    expect(reparsed.canonicalSearch).toBe(canonical);
    expect(reparsed.selection.rejections).toEqual([]);
    expect(reparsed.rejectedContext).toBeNull();
  });
});

describe("Compare style toggling", () => {
  it("holds two to three directions", () => {
    expect(COMPARE_MIN_STYLES).toBe(2);
    expect(COMPARE_MAX_STYLES).toBe(3);
  });

  it("adds a direction at the end of the selection", () => {
    expect(toggleCompareStyle([], "modern-saas")).toEqual(["modern-saas"]);
    expect(toggleCompareStyle(["modern-saas"], "minimal-clean")).toEqual([
      "modern-saas",
      "minimal-clean",
    ]);
    expect(toggleCompareStyle(["modern-saas", "minimal-clean"], "glassmorphism")).toEqual([
      "modern-saas",
      "minimal-clean",
      "glassmorphism",
    ]);
  });

  it("removes a selected direction and keeps the order of the rest", () => {
    expect(
      toggleCompareStyle(["modern-saas", "minimal-clean", "glassmorphism"], "minimal-clean"),
    ).toEqual(["modern-saas", "glassmorphism"]);
  });

  it("refuses a fourth direction and returns the selection unchanged", () => {
    expect(
      toggleCompareStyle(["modern-saas", "minimal-clean", "glassmorphism"], "flat-design"),
    ).toEqual(["modern-saas", "minimal-clean", "glassmorphism"]);
  });

  it("frees a place for another direction once one leaves a full selection", () => {
    const reduced = toggleCompareStyle(
      ["modern-saas", "minimal-clean", "glassmorphism"],
      "modern-saas",
    );

    expect(reduced).toEqual(["minimal-clean", "glassmorphism"]);
    expect(toggleCompareStyle(reduced, "flat-design")).toEqual([
      "minimal-clean",
      "glassmorphism",
      "flat-design",
    ]);
  });

  it("never changes the selection it receives", () => {
    const full = Object.freeze(["modern-saas", "minimal-clean", "glassmorphism"]);
    const single = Object.freeze(["modern-saas"]);

    expect(() => toggleCompareStyle(full, "flat-design")).not.toThrow();
    expect(() => toggleCompareStyle(full, "minimal-clean")).not.toThrow();
    expect(() => toggleCompareStyle(single, "minimal-clean")).not.toThrow();
    expect(full).toEqual(["modern-saas", "minimal-clean", "glassmorphism"]);
    expect(single).toEqual(["modern-saas"]);
  });
});
