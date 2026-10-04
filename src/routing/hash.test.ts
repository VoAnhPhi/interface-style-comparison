import { describe, expect, it } from "vitest";

import { decodeHashId } from "./hash";
import { getEvolutionRoute, getMethodologyRoute } from "./routes";

describe("decodeHashId", () => {
  it("returns null for an empty fragment or a bare hash", () => {
    expect(decodeHashId("")).toBeNull();
    expect(decodeHashId("#")).toBeNull();
  });

  it("returns the element id the fragment names", () => {
    expect(decodeHashId("#criterion-usability")).toBe("criterion-usability");
    expect(decodeHashId("criterion-usability")).toBe("criterion-usability");
  });

  it("decodes a percent-encoded id", () => {
    expect(decodeHashId("#source%20notes")).toBe("source notes");
    expect(decodeHashId("#%C3%A9tude")).toBe("étude");
  });

  it("reads back an id that the route helpers encoded into a URL", () => {
    const anchorId = "étude 100% #2";

    for (const route of [getMethodologyRoute(anchorId), getEvolutionRoute(anchorId)]) {
      expect(decodeHashId(new URL(route, "https://research.test").hash)).toBe(anchorId);
    }
  });

  it("returns the raw fragment text when a percent sequence is malformed", () => {
    expect(decodeHashId("#100%")).toBe("100%");
    expect(decodeHashId("#%E0%A4%A")).toBe("%E0%A4%A");
    expect(decodeHashId("#%zz-section")).toBe("%zz-section");
  });
});
