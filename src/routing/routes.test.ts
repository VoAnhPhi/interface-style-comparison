import { describe, expect, it } from "vitest";
import { APP_ROUTES, getStyleRoute } from "./routes";

describe("typed application routes", () => {
  it("keeps the accepted landing and Explorer paths stable", () => {
    expect(APP_ROUTES).toEqual({
      landing: "/",
      explorer: "/styles",
      styleDetail: "/styles/:slug",
      finder: "/finder",
      compare: "/compare",
      evolution: "/evolution",
      methodology: "/methodology",
    });
  });

  it("builds bookmarkable style URLs", () => {
    expect(getStyleRoute("modern-saas")).toBe("/styles/modern-saas");
    expect(getStyleRoute("style with space")).toBe("/styles/style%20with%20space");
  });
});
