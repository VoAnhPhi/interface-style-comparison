import { expect, type Page } from "@playwright/test";
import { inflateSync } from "node:zlib";
import { normalizedResearchStyles } from "../src/domain/research/catalog";

/** Every catalog dossier slug, in catalog order. */
export const STYLE_SLUGS: readonly string[] = normalizedResearchStyles.map((style) => style.slug);

/** Skip reason for keyboard walks in WebKit, which leaves links out of the Tab order by default. */
export const WEBKIT_TAB_ORDER =
  "WebKit leaves links out of the Tab order by default (Safari's 'Press Tab to highlight each item' setting).";

export const COMPARE_WITH_THREE_STYLES =
  "/compare?styles=modern-saas,minimal-clean,enterprise-admin&context=dashboard-admin";

export type Route = { name: string; path: string };

/** The routes the layout specs sweep: every page a reader can reach, plus Not Found. */
export const ROUTES: readonly Route[] = [
  { name: "landing", path: "/" },
  { name: "style catalog", path: "/styles" },
  ...STYLE_SLUGS.map((slug) => ({ name: `${slug} dossier`, path: `/styles/${slug}` })),
  { name: "compare selection state", path: "/compare" },
  { name: "compare with three styles", path: COMPARE_WITH_THREE_STYLES },
  { name: "evolution", path: "/evolution" },
  { name: "methodology", path: "/methodology" },
  { name: "not found", path: "/no-such-research-path" },
];

/**
 * Waits until a lazy route has rendered and its layout is final: the route and
 * specimen loaders are gone, web fonts are loaded, eager images have decoded,
 * and two frames have painted. Fonts are awaited after a painted frame, since
 * a font only starts loading once rendered text asks for it.
 */
export async function settle(page: Page) {
  await expect(page.locator("#main")).toBeAttached();
  await expect(page.getByText(/^Loading (research view|specimen)\.\.\.$/)).toHaveCount(0);
  await page.evaluate(async () => {
    const twoFrames = () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    await twoFrames();
    await document.fonts.ready;
    const pending = Array.from(document.images).filter((image) => !image.complete && image.loading !== "lazy");
    await Promise.all(pending.map((image) => new Promise((resolve) => {
      image.addEventListener("load", resolve, { once: true });
      image.addEventListener("error", resolve, { once: true });
    })));
    await twoFrames();
  });
}

export async function openRoute(page: Page, path: string) {
  await page.goto(path);
  await settle(page);
}

export type OverflowReport = {
  /** How far the page actually scrolls sideways (0 when it fits). */
  scrollableBy: number;
  /**
   * The elements that cause it: each passes the page's content edge outside any
   * clipping or scrolling box, and further than its parent does.
   */
  offenders: string[];
};

/**
 * Reads horizontal overflow from the real scroll container: it asks the page
 * to scroll sideways and reports how far it went. `scrollWidth` alone can
 * miss overflow that only the reserved scrollbar gutter creates.
 */
export async function measureHorizontalOverflow(page: Page): Promise<OverflowReport> {
  return page.evaluate(() => {
    const startX = window.scrollX;
    const startY = window.scrollY;
    window.scrollTo({ behavior: "instant", left: 100_000, top: startY });
    const scrollableBy = window.scrollX;
    window.scrollTo({ behavior: "instant", left: startX, top: startY });

    const offenders: string[] = [];
    if (scrollableBy > 0) {
      const root = document.documentElement;
      const edge = Math.min(root.clientWidth, root.getBoundingClientRect().right);
      const contained = (element: Element) => {
        for (let ancestor = element.parentElement; ancestor && ancestor !== root; ancestor = ancestor.parentElement) {
          if (getComputedStyle(ancestor).overflowX !== "visible") return true;
        }
        return false;
      };
      const name = (element: Element) => {
        const classes = typeof element.className === "string" ? element.className.trim().split(/\s+/).filter(Boolean) : [];
        return element.tagName.toLowerCase() + (element.id ? `#${element.id}` : "") + classes.map((value) => `.${value}`).join("");
      };
      for (const element of [document.body, ...Array.from(document.body.querySelectorAll("*"))]) {
        const { right, width } = element.getBoundingClientRect();
        const parent = element.parentElement;
        const parentRight = parent && parent !== root ? parent.getBoundingClientRect().right : edge;
        if (width <= 1 || right <= edge + 0.5 || right <= parentRight + 0.5 || contained(element)) continue;
        offenders.push(`${name(element)} ends ${Math.round((right - edge) * 10) / 10}px past the page's content edge (${Math.round(edge)}px)`);
        if (offenders.length === 5) break;
      }
    }

    return { offenders, scrollableBy };
  });
}

/** Number of distinct rows the matched elements occupy (by rounded top edge). */
export async function countRows(page: Page, selector: string): Promise<number> {
  return page.evaluate((itemSelector) => {
    const tops = Array.from(document.querySelectorAll(itemSelector)).map((element) => Math.round(element.getBoundingClientRect().top));
    return new Set(tops).size;
  }, selector);
}

/**
 * Bottom edge of the sticky chrome currently pinned at the top of the
 * viewport: each matched element counts only while it is `position: sticky`,
 * displayed, and resting at its sticky offset.
 */
export async function pinnedChromeBottom(page: Page, selectors: readonly string[]): Promise<number> {
  return page.evaluate((chromeSelectors) => {
    let bottom = 0;
    for (const selector of chromeSelectors) {
      for (const element of Array.from(document.querySelectorAll<HTMLElement>(selector))) {
        const style = getComputedStyle(element);
        if (style.position !== "sticky" || style.display === "none") continue;
        const rect = element.getBoundingClientRect();
        const offset = parseFloat(style.top) || 0;
        if (rect.height > 0 && Math.abs(rect.top - offset) < 1) bottom = Math.max(bottom, rect.bottom);
      }
    }
    return bottom;
  }, selectors);
}

/** Waits until `window.scrollY` stops changing (wheel and smooth scrolling run asynchronously). */
export async function waitForScrollToSettle(page: Page) {
  let previous = Number.NaN;
  await expect.poll(async () => {
    const current = await page.evaluate(() => window.scrollY);
    const settled = current === previous;
    previous = current;
    return settled;
  }, { intervals: [100], timeout: 5_000 }).toBe(true);
}

/** Top of an element relative to the viewport. */
export async function viewportTop(page: Page, selector: string): Promise<number> {
  return page.evaluate((target) => {
    const element = document.querySelector(target);
    if (!element) throw new Error(`No element matches ${target}`);
    return element.getBoundingClientRect().top;
  }, selector);
}

type ScrollTriggerProbe = {
  e2eScrollTrigger?: {
    getAll: () => unknown[];
    addEventListener: (type: string, callback: () => void) => void;
    removeEventListener: (type: string, callback: () => void) => void;
  };
  e2eRefresh?: Promise<boolean>;
};

/**
 * Keeps the app's ScrollTrigger on `window.e2eScrollTrigger` for the probes
 * below. GSAP is bundled as an ES module and sets no globals, so this imports
 * the already-loaded `gsap` chunk by its URL: the browser returns the same
 * module instance the app uses. Resolves false while that chunk is not loaded.
 */
async function exposeScrollTrigger(page: Page): Promise<boolean> {
  return page.evaluate(async () => {
    const probe = window as unknown as ScrollTriggerProbe;
    if (probe.e2eScrollTrigger) return true;
    const chunk = performance.getEntriesByType("resource")
      .map(({ name }) => name)
      .find((name) => /\/assets\/gsap-[\w-]+\.js$/.test(name));
    if (!chunk) return false;
    const exports = Object.values(await import(chunk)) as unknown[];
    probe.e2eScrollTrigger = exports.find((value): value is NonNullable<ScrollTriggerProbe["e2eScrollTrigger"]> =>
      typeof value === "function" && typeof (value as { getAll?: unknown }).getAll === "function");
    return Boolean(probe.e2eScrollTrigger);
  });
}

/** Number of live ScrollTrigger instances, or null before the gsap chunk has loaded. */
export async function scrollTriggerCount(page: Page): Promise<number | null> {
  if (!(await exposeScrollTrigger(page))) return null;
  return page.evaluate(() => (window as unknown as ScrollTriggerProbe).e2eScrollTrigger?.getAll().length ?? null);
}

/**
 * Arms a promise that resolves when ScrollTrigger finishes its next refresh
 * (it refreshes after a resize and after a reduced-motion switch). Arm it
 * before the change, then await `waitForScrollTriggerRefresh`.
 */
export async function armScrollTriggerRefresh(page: Page) {
  expect(await exposeScrollTrigger(page), "the gsap chunk has loaded").toBe(true);
  await page.evaluate(() => {
    const probe = window as unknown as ScrollTriggerProbe;
    const scrollTrigger = probe.e2eScrollTrigger;
    probe.e2eRefresh = new Promise<boolean>((resolve) => {
      const done = () => {
        scrollTrigger?.removeEventListener("refresh", done);
        resolve(true);
      };
      scrollTrigger?.addEventListener("refresh", done);
    });
  });
}

export async function waitForScrollTriggerRefresh(page: Page) {
  const refreshed = await page.evaluate(() => Promise.race([
    (window as unknown as ScrollTriggerProbe).e2eRefresh ?? Promise.resolve(false),
    new Promise<boolean>((resolve) => setTimeout(() => resolve(false), 5_000)),
  ]));
  expect(refreshed, "ScrollTrigger refreshed").toBe(true);
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
}

/**
 * Text and images a reader cannot see: content with an effective opacity
 * below 1 (its own opacity times every ancestor's) or `visibility: hidden`.
 * Decorative SVG internals and assistive-only text are ignored.
 */
export async function findHiddenContent(page: Page, rootSelector: string): Promise<string[]> {
  return page.evaluate((selector) => {
    const root = document.querySelector(selector);
    if (!root) throw new Error(`No element matches ${selector}`);
    const hidden: string[] = [];
    for (const element of Array.from(root.querySelectorAll<HTMLElement>("*"))) {
      if (element.closest("svg") || element.closest("[aria-hidden='true']")) continue;
      const hasText = Array.from(element.childNodes).some((node) => node.nodeType === Node.TEXT_NODE && node.textContent?.trim());
      if (!hasText && element.tagName !== "IMG") continue;
      const style = getComputedStyle(element);
      if (style.display === "none" || style.clipPath.startsWith("inset(50%")) continue;
      let opacity = 1;
      for (let node: HTMLElement | null = element; node; node = node.parentElement) {
        opacity *= parseFloat(getComputedStyle(node).opacity);
      }
      if (opacity < 0.999 || style.visibility !== "visible") {
        const label = (element.textContent ?? element.getAttribute("alt") ?? "").trim().slice(0, 40);
        hidden.push(`${element.tagName.toLowerCase()} "${label}" (opacity ${Math.round(opacity * 100) / 100}, ${style.visibility})`);
      }
    }
    return hidden;
  }, rootSelector);
}

/**
 * True when a sighted reader cannot see the element: it or an ancestor is not
 * rendered, invisible, fully transparent, or clipped to a 1px box (text meant
 * for assistive technology only). Runs in the page; see `installTextProbes`.
 */
function isHiddenForSighted(element: Element): boolean {
  for (let node: Element | null = element; node; node = node.parentElement) {
    const style = getComputedStyle(node);
    if (style.display === "none" || style.visibility !== "visible" || style.opacity === "0") return true;
    if (style.clipPath.startsWith("inset(50%")) return true;
    if (/rect\(\s*0(px)?[\s,]+0(px)?[\s,]+0(px)?[\s,]+0(px)?\s*\)/.test(style.clip)) return true;
    const rect = node.getBoundingClientRect();
    if (style.position === "absolute" && rect.width <= 1 && rect.height <= 1) return true;
  }
  return false;
}

type TextProbes = { e2eIsHiddenForSighted: (element: Element) => boolean };

/** Defines the shared in-page predicates once, so every text probe applies the same rules. */
async function installTextProbes(page: Page) {
  await page.evaluate(`window.e2eIsHiddenForSighted = ${isHiddenForSighted.toString()}`);
}

export type GeometryOptions = {
  /** The scene to audit. */
  root: string;
  /** Subtrees left out of the audit (for example the shared reference sections below a scene). */
  exclude?: readonly string[];
};

/**
 * Audits every visible text run inside a scene and returns one line per defect:
 *
 * - "crosses": a run reaches past a framed box (background, border, or shadow)
 *   that contains it. A caption that is absolutely positioned outside its own
 *   frame on purpose is held to the next frame up instead.
 * - "clipped": a run passes the padding box of an ancestor with
 *   `overflow: hidden` or `clip` (ellipsis and line clamps included).
 * - "overlap": runs from two different layout boxes intersect.
 *
 * Runs are measured as line boxes (the glyph band trimmed to the line height),
 * so a tight line height is not mistaken for overlap or clipping.
 */
export async function auditTextGeometry(page: Page, options: GeometryOptions): Promise<string[]> {
  await installTextProbes(page);
  return page.evaluate(({ exclude, root: rootSelector }) => {
    const root = document.querySelector(rootSelector);
    if (!root) throw new Error(`No element matches ${rootSelector}`);
    const isHiddenForSighted = (window as unknown as TextProbes).e2eIsHiddenForSighted;
    const tolerance = 1;
    type Box = { left: number; right: number; top: number; bottom: number };

    const describe = (element: Element) => {
      const classes = typeof element.className === "string" ? element.className.trim().split(/\s+/).filter(Boolean).slice(0, 2) : [];
      return [element.tagName.toLowerCase(), ...classes].join(".");
    };
    const isFramed = (style: CSSStyleDeclaration) => {
      const background = /rgba\(0, 0, 0, 0\)|transparent/.test(style.backgroundColor) ? "" : style.backgroundColor;
      const border = ["Top", "Right", "Bottom", "Left"].some((side) =>
        parseFloat(style.getPropertyValue(`border-${side.toLowerCase()}-width`)) > 0
        && style.getPropertyValue(`border-${side.toLowerCase()}-style`) !== "none");
      return Boolean(background) || style.backgroundImage !== "none" || border || style.boxShadow !== "none";
    };
    const scrolls = (style: CSSStyleDeclaration) => /auto|scroll/.test(style.overflowX) || /auto|scroll/.test(style.overflowY);
    const layoutBox = (element: Element) => {
      for (let node: Element | null = element; node; node = node.parentElement) {
        if (getComputedStyle(node).display !== "inline") return node;
      }
      return element;
    };
    const lineHeightOf = (element: Element, fallback: number) => {
      const value = parseFloat(getComputedStyle(element).lineHeight);
      return Number.isFinite(value) ? value : fallback;
    };

    type Run = { text: string; parent: Element; box: Element; rects: Box[] };
    const runs: Run[] = [];
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const text = node.textContent?.trim() ?? "";
      const parent = node.parentElement;
      if (!text || !parent || exclude.some((selector) => parent.closest(selector))) continue;
      if (isHiddenForSighted(parent)) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      const rects = Array.from(range.getClientRects())
        .filter((rect) => rect.width > 0.5 && rect.height > 0.5)
        .map((rect) => {
          const band = Math.min(rect.height, lineHeightOf(parent, rect.height));
          const middle = rect.top + rect.height / 2;
          return { bottom: middle + band / 2, left: rect.left, right: rect.right, top: middle - band / 2 };
        });
      if (rects.length > 0) runs.push({ box: layoutBox(parent), parent, rects, text: text.slice(0, 40) });
    }

    const problems: string[] = [];
    const outsideBy = (rect: Box, frame: Box) => Math.max(frame.left - rect.left, rect.right - frame.right, frame.top - rect.top, rect.bottom - frame.bottom);

    for (const run of runs) {
      // Framed boxes that contain the run, up to the scene root.
      let positionedBetween = false;
      let scrollerBetween = false;
      for (let element: Element | null = run.parent; element; element = element.parentElement) {
        const style = getComputedStyle(element);
        if (!scrollerBetween && style.display !== "inline" && isFramed(style)) {
          const frame = element.getBoundingClientRect();
          const entirelyOutside = run.rects.every((rect) =>
            rect.right <= frame.left || rect.left >= frame.right || rect.bottom <= frame.top || rect.top >= frame.bottom);
          if (entirelyOutside && positionedBetween) {
            positionedBetween = false;
          } else {
            const worst = Math.max(...run.rects.map((rect) => outsideBy(rect, frame)));
            if (worst > tolerance) {
              problems.push(`crosses: "${run.text}" reaches ${Math.round(worst * 10) / 10}px past ${describe(element)}`);
              break;
            }
          }
        }
        if (style.position === "absolute" || style.position === "fixed") positionedBetween = true;
        if (scrolls(style)) scrollerBetween = true;
        if (element === root) break;
      }

      // Ancestors that clip, up to the first one that scrolls.
      for (let element: Element | null = run.parent; element && element !== document.documentElement; element = element.parentElement) {
        const style = getComputedStyle(element);
        if (scrolls(style)) break;
        const clipsX = /hidden|clip/.test(style.overflowX);
        const clipsY = /hidden|clip/.test(style.overflowY);
        if (!clipsX && !clipsY) continue;
        const outer = element.getBoundingClientRect();
        const inner = {
          bottom: outer.bottom - parseFloat(style.borderBottomWidth),
          left: outer.left + parseFloat(style.borderLeftWidth),
          right: outer.right - parseFloat(style.borderRightWidth),
          top: outer.top + parseFloat(style.borderTopWidth),
        };
        const clipped = run.rects.some((rect) =>
          (clipsX && (rect.left < inner.left - tolerance || rect.right > inner.right + tolerance))
          || (clipsY && (rect.top < inner.top - tolerance || rect.bottom > inner.bottom + tolerance)));
        if (clipped) {
          problems.push(`clipped: "${run.text}" is cut by ${describe(element)} (overflow ${style.overflowX} ${style.overflowY})`);
          break;
        }
      }
    }

    for (let first = 0; first < runs.length; first += 1) {
      for (let second = first + 1; second < runs.length; second += 1) {
        const a = runs[first];
        const b = runs[second];
        if (a.box === b.box) continue;
        const hit = a.rects.some((ra) => b.rects.some((rb) => {
          const width = Math.min(ra.right, rb.right) - Math.max(ra.left, rb.left);
          const height = Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top);
          return width > 2 && height > Math.min(ra.bottom - ra.top, rb.bottom - rb.top) * 0.3;
        }));
        if (hit) problems.push(`overlap: "${a.text}" and "${b.text}" intersect`);
      }
    }

    return problems;
  }, { exclude: [...(options.exclude ?? [])], root: options.root });
}

type ContrastItem = {
  text: string;
  color: [number, number, number, number];
  opacity: number;
  rects: Array<{ x: number; y: number; width: number; height: number }>;
};

/**
 * Text contrast measured on rendered pixels. The page is captured once with
 * the text inside `rootSelector` made transparent, so each line box holds
 * exactly the background its text sits on (gradients, translucent cards, and
 * textures included). Each run's color, alpha, and opacity are composited over
 * those pixels and compared with WCAG relative luminance. A run fails when its
 * 2nd-percentile ratio across the sampled pixels is below `minimumRatio`.
 */
export async function findLowContrastText(page: Page, rootSelector: string, minimumRatio: number): Promise<string[]> {
  await installTextProbes(page);
  const { clip, items } = await page.evaluate((selector) => {
    window.scrollTo({ behavior: "instant", left: 0, top: 0 });
    const root = document.querySelector(selector);
    if (!root) throw new Error(`No element matches ${selector}`);
    const isHiddenForSighted = (window as unknown as TextProbes).e2eIsHiddenForSighted;
    const canvas = document.createElement("canvas");
    canvas.width = 1;
    canvas.height = 1;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) throw new Error("No 2D canvas context");
    // Any CSS color syntax (rgb, color(srgb), oklch, color-mix results) becomes sRGB bytes.
    const toRgba = (color: string): [number, number, number, number] => {
      context.clearRect(0, 0, 1, 1);
      context.fillStyle = "rgba(0, 0, 0, 0)";
      context.fillStyle = color;
      context.fillRect(0, 0, 1, 1);
      const [red, green, blue, alpha] = context.getImageData(0, 0, 1, 1).data;
      return [red, green, blue, alpha / 255];
    };

    const found: ContrastItem[] = [];
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const text = node.textContent?.trim() ?? "";
      const parent = node.parentElement;
      if (!text || !parent || isHiddenForSighted(parent)) continue;
      const style = getComputedStyle(parent);
      let opacity = 1;
      for (let element: Element | null = parent; element; element = element.parentElement) {
        opacity *= parseFloat(getComputedStyle(element).opacity);
      }
      const range = document.createRange();
      range.selectNodeContents(node);
      const rects = Array.from(range.getClientRects())
        .filter((rect) => rect.width >= 2 && rect.height >= 4)
        .map((rect) => ({ height: rect.height, width: rect.width, x: rect.left + window.scrollX, y: rect.top + window.scrollY }));
      if (rects.length === 0) continue;
      found.push({ color: toRgba(style.webkitTextFillColor || style.color), opacity, rects, text: text.slice(0, 50) });
    }

    const hide = document.createElement("style");
    hide.id = "e2e-transparent-text";
    hide.textContent = `${selector}, ${selector} * { color: transparent !important; -webkit-text-fill-color: transparent !important; text-shadow: none !important; text-decoration-color: transparent !important; }`;
    document.head.append(hide);
    const box = root.getBoundingClientRect();
    return {
      clip: {
        height: Math.ceil(box.height),
        width: Math.ceil(box.width),
        x: Math.floor(box.left + window.scrollX),
        y: Math.floor(box.top + window.scrollY),
      },
      items: found,
    };
  }, rootSelector);

  let png: Buffer;
  try {
    png = await page.screenshot({ animations: "disabled", caret: "hide", clip, fullPage: true });
  } finally {
    await page.evaluate(() => document.getElementById("e2e-transparent-text")?.remove());
  }

  const image = decodePng(png);
  const luminance = (red: number, green: number, blue: number) => {
    const channel = (value: number) => {
      const unit = value / 255;
      return unit <= 0.03928 ? unit / 12.92 : ((unit + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * channel(red) + 0.7152 * channel(green) + 0.0722 * channel(blue);
  };
  const failures: string[] = [];

  for (const item of items) {
    const [red, green, blue, alpha] = item.color;
    const ink = alpha * item.opacity;
    if (ink === 0) continue;
    const ratios: number[] = [];
    for (const rect of item.rects) {
      const left = Math.max(0, Math.ceil(rect.x - clip.x + 1));
      const right = Math.min(image.width - 1, Math.floor(rect.x - clip.x + rect.width - 1));
      const top = Math.max(0, Math.ceil(rect.y - clip.y + 1));
      const bottom = Math.min(image.height - 1, Math.floor(rect.y - clip.y + rect.height - 1));
      for (let y = top; y <= bottom; y += 2) {
        for (let x = left; x <= right; x += 2) {
          const offset = (y * image.width + x) * 3;
          const backRed = image.rgb[offset];
          const backGreen = image.rgb[offset + 1];
          const backBlue = image.rgb[offset + 2];
          const text = luminance(red * ink + backRed * (1 - ink), green * ink + backGreen * (1 - ink), blue * ink + backBlue * (1 - ink));
          const back = luminance(backRed, backGreen, backBlue);
          ratios.push((Math.max(text, back) + 0.05) / (Math.min(text, back) + 0.05));
        }
      }
    }
    if (ratios.length === 0) continue;
    ratios.sort((a, b) => a - b);
    const low = ratios[Math.floor(ratios.length * 0.02)];
    if (low < minimumRatio) {
      failures.push(`"${item.text}" reaches ${low.toFixed(2)}:1 (lowest pixel ${ratios[0].toFixed(2)}:1)`);
    }
  }

  return failures;
}

/** Minimal PNG decoder for 8-bit RGB and RGBA screenshots; returns packed RGB bytes. */
export function decodePng(buffer: Buffer): { width: number; height: number; rgb: Uint8Array } {
  if (buffer.readUInt32BE(0) !== 0x89504e47) throw new Error("Not a PNG image");
  let position = 8;
  let width = 0;
  let height = 0;
  let bitDepth = 0;
  let colorType = 0;
  const data: Buffer[] = [];
  while (position < buffer.length) {
    const length = buffer.readUInt32BE(position);
    const type = buffer.toString("ascii", position + 4, position + 8);
    const chunk = buffer.subarray(position + 8, position + 8 + length);
    if (type === "IHDR") {
      width = chunk.readUInt32BE(0);
      height = chunk.readUInt32BE(4);
      bitDepth = chunk[8];
      colorType = chunk[9];
    } else if (type === "IDAT") {
      data.push(chunk);
    } else if (type === "IEND") {
      break;
    }
    position += 12 + length;
  }
  if (bitDepth !== 8 || (colorType !== 2 && colorType !== 6)) {
    throw new Error(`Unsupported PNG format: bit depth ${bitDepth}, color type ${colorType}`);
  }

  const channels = colorType === 6 ? 4 : 3;
  const stride = width * channels;
  const raw = inflateSync(Buffer.concat(data));
  const rgb = new Uint8Array(width * height * 3);
  let previous = new Uint8Array(stride);
  let current = new Uint8Array(stride);

  for (let y = 0; y < height; y += 1) {
    const rowStart = y * (stride + 1);
    const filter = raw[rowStart];
    for (let x = 0; x < stride; x += 1) {
      const left = x >= channels ? current[x - channels] : 0;
      const up = previous[x];
      const upLeft = x >= channels ? previous[x - channels] : 0;
      let value = raw[rowStart + 1 + x];
      if (filter === 1) value += left;
      else if (filter === 2) value += up;
      else if (filter === 3) value += (left + up) >> 1;
      else if (filter === 4) {
        const estimate = left + up - upLeft;
        const toLeft = Math.abs(estimate - left);
        const toUp = Math.abs(estimate - up);
        const toUpLeft = Math.abs(estimate - upLeft);
        value += toLeft <= toUp && toLeft <= toUpLeft ? left : toUp <= toUpLeft ? up : upLeft;
      }
      current[x] = value & 0xff;
    }
    for (let x = 0; x < width; x += 1) {
      rgb[(y * width + x) * 3] = current[x * channels];
      rgb[(y * width + x) * 3 + 1] = current[x * channels + 1];
      rgb[(y * width + x) * 3 + 2] = current[x * channels + 2];
    }
    [previous, current] = [current, previous];
  }

  return { height, rgb, width };
}
