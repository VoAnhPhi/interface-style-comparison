import { describe, expect, it } from "vitest";

import {
  DETAIL_MAX_LENGTH,
  parseDetailParam,
  toSearch,
  withDetailParam,
  withoutDetailParam,
  type DetailIds,
} from "./detailParam";

const IDS: DetailIds = {
  dna: new Set(["density", "depth"]),
  evaluation: new Set(["accessibility"]),
};

describe("the ?detail= key of the reading pages", () => {
  it("reads an item the page has, and the read-all view of a kind it has", () => {
    expect(parseDetailParam("dna:density", IDS)).toEqual({ kind: "dna", id: "density" });
    expect(parseDetailParam("evaluation:all", IDS)).toEqual({ kind: "evaluation", id: "all" });
  });

  it("reads no key as no detail", () => {
    expect(parseDetailParam(null, IDS)).toBeNull();
    expect(parseDetailParam("", IDS)).toBeNull();
  });

  it("rejects an id the page does not have, and a kind the page does not offer", () => {
    expect(parseDetailParam("dna:motion", IDS)).toBe("invalid");
    expect(parseDetailParam("fit:dashboard-admin", IDS)).toBe("invalid");
    expect(parseDetailParam("fit:all", IDS)).toBe("invalid");
  });

  it("rejects a kind outside the fixed list, even one that names an object property", () => {
    expect(parseDetailParam("chart:density", IDS)).toBe("invalid");
    expect(parseDetailParam("constructor:all", IDS)).toBe("invalid");
    expect(parseDetailParam("__proto__:density", IDS)).toBe("invalid");
  });

  it("rejects a value without exactly one colon, or with an empty part", () => {
    expect(parseDetailParam("density", IDS)).toBe("invalid");
    expect(parseDetailParam("dna:density:extra", IDS)).toBe("invalid");
    expect(parseDetailParam("dna:", IDS)).toBe("invalid");
    expect(parseDetailParam(":density", IDS)).toBe("invalid");
  });

  it("rejects a value longer than the cap before reading it", () => {
    const longId = "d".repeat(DETAIL_MAX_LENGTH);
    const ids: DetailIds = { dna: new Set([longId]) };

    expect(parseDetailParam(`dna:${longId}`, ids)).toBe("invalid");
    expect(parseDetailParam(`dna:${"d".repeat(DETAIL_MAX_LENGTH - 4)}`, { dna: new Set(["d".repeat(DETAIL_MAX_LENGTH - 4)]) }))
      .toEqual({ kind: "dna", id: "d".repeat(DETAIL_MAX_LENGTH - 4) });
  });

  it("sets and removes the key while other keys keep their order, the colon left readable", () => {
    expect(withDetailParam("?classification=visual-aesthetic", { kind: "dna", id: "density" }))
      .toBe("?classification=visual-aesthetic&detail=dna:density");
    expect(withDetailParam("?detail=dna:depth&q=glass", { kind: "evaluation", id: "all" }))
      .toBe("?detail=evaluation:all&q=glass");
    expect(withDetailParam("?q=glass&detail=dna:depth", null)).toBe("?q=glass");
    expect(withDetailParam("?detail=dna:depth", null)).toBe("");
  });

  it("compares two entries that differ only in the open detail as the same page", () => {
    expect(withoutDetailParam("?q=glass&detail=dna:depth")).toBe(withoutDetailParam("?q=glass"));
    expect(withoutDetailParam("?q=glass&detail=dna:depth")).not.toBe(withoutDetailParam("?q=clay"));
  });

  it("keeps every other character encoded", () => {
    expect(toSearch(new URLSearchParams({ q: "a&b c", detail: "dna:depth" }))).toBe("?q=a%26b+c&detail=dna:depth");
  });
});
