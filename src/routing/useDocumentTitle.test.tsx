// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { formatDocumentTitle, SITE_NAME, useDocumentTitle } from "./useDocumentTitle";

function RouteTitle({ page }: { page?: string }) {
  useDocumentTitle(page);
  return null;
}

beforeEach(() => {
  document.title = "Previous page";
});

afterEach(() => {
  cleanup();
});

describe("formatDocumentTitle", () => {
  it("puts the page name before the site name", () => {
    expect(SITE_NAME).toBe("Interface Style Research");
    expect(formatDocumentTitle("Compare")).toBe("Compare - Interface Style Research");
    expect(formatDocumentTitle("Not found")).toBe("Not found - Interface Style Research");
  });

  it("uses the site name alone when there is no page name", () => {
    expect(formatDocumentTitle()).toBe("Interface Style Research");
    expect(formatDocumentTitle("")).toBe("Interface Style Research");
  });
});

describe("useDocumentTitle", () => {
  it("sets the formatted title while the route is mounted", () => {
    render(<RouteTitle page="Methodology" />);

    expect(document.title).toBe("Methodology - Interface Style Research");
  });

  it("sets the site name alone for the home page", () => {
    render(<RouteTitle />);

    expect(document.title).toBe("Interface Style Research");
  });

  it("restores the previous title when the route unmounts", () => {
    const { unmount } = render(<RouteTitle page="Evolution" />);

    unmount();

    expect(document.title).toBe("Previous page");
  });

  it("follows a page name change and still restores the original title on unmount", () => {
    const { rerender, unmount } = render(<RouteTitle page="Modern SaaS" />);

    rerender(<RouteTitle page="Glassmorphism" />);
    expect(document.title).toBe("Glassmorphism - Interface Style Research");

    unmount();
    expect(document.title).toBe("Previous page");
  });

  it("shows the next route's title when one route replaces another", () => {
    const { rerender } = render(<RouteTitle key="compare" page="Compare" />);

    rerender(<RouteTitle key="evolution" page="Evolution" />);

    expect(document.title).toBe("Evolution - Interface Style Research");
  });
});
