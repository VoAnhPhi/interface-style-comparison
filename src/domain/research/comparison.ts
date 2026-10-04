import {
  type ComparisonContext,
  isVocabularyValue,
} from "./vocabulary";

/** Compare shows a comparison only once two directions are selected. */
export const COMPARE_MIN_STYLES = 2;

/**
 * More than three directions raises cognitive load and lowers visual
 * comparison quality, so a fourth selection is refused rather than replacing
 * an existing one.
 */
export const COMPARE_MAX_STYLES = 3;

/** `general` compares characteristics only and is omitted from the URL. */
export const DEFAULT_COMPARISON_CONTEXT: ComparisonContext = "general";

const STYLES_PARAM = "styles";
const CONTEXT_PARAM = "context";

export type CompareSelectionRejectionReason =
  | "invalid"
  | "duplicate"
  | "over-limit";

export type CompareSelectionRejection = {
  slug: string;
  reason: CompareSelectionRejectionReason;
};

export type CompareSelection = {
  styles: string[];
  rejections: CompareSelectionRejection[];
  ready: boolean;
};

export type CompareQueryState = {
  styles: readonly string[];
  context: ComparisonContext;
};

export type ParsedCompareQuery = {
  selection: CompareSelection;
  context: ComparisonContext;
  /** The unsupported `context` value that fell back to `general`, if any. */
  rejectedContext: string | null;
  /** The single URL shape for this state; empty when nothing is selected in `general`. */
  canonicalSearch: string;
};

export function normalizeCompareSelection(
  requestedSlugs: readonly string[],
  validSlugs: ReadonlySet<string>,
): CompareSelection {
  const styles: string[] = [];
  const rejections: CompareSelectionRejection[] = [];
  const seen = new Set<string>();

  requestedSlugs.forEach((slug) => {
    if (!validSlugs.has(slug)) {
      rejections.push({ slug, reason: "invalid" });
      return;
    }

    if (seen.has(slug)) {
      rejections.push({ slug, reason: "duplicate" });
      return;
    }

    seen.add(slug);

    if (styles.length === COMPARE_MAX_STYLES) {
      rejections.push({ slug, reason: "over-limit" });
      return;
    }

    styles.push(slug);
  });

  return {
    styles,
    rejections,
    ready: styles.length >= COMPARE_MIN_STYLES,
  };
}

export function isComparisonContext(value: unknown): value is ComparisonContext {
  return isVocabularyValue("comparisonContext", value);
}

function normalizeToken(value: string): string {
  return value.trim().toLowerCase();
}

/**
 * Reads `/compare` query state. Accepts `styles=a,b,c`, repeated `styles`
 * parameters, stray whitespace, mixed case, and empty segments; the first
 * `context` value wins. Invalid, duplicate, and over-limit slugs are recorded
 * as rejections, and an unsupported context falls back to `general`.
 */
export function parseCompareQuery(
  search: string,
  validSlugs: ReadonlySet<string>,
): ParsedCompareQuery {
  const params = new URLSearchParams(search);
  const requestedSlugs = params
    .getAll(STYLES_PARAM)
    .flatMap((value) => value.split(","))
    .map(normalizeToken)
    .filter((slug) => slug.length > 0);
  const selection = normalizeCompareSelection(requestedSlugs, validSlugs);

  const rawContext = params.get(CONTEXT_PARAM)?.trim() ?? "";
  const contextToken = normalizeToken(rawContext);
  const context = isComparisonContext(contextToken)
    ? contextToken
    : DEFAULT_COMPARISON_CONTEXT;
  const rejectedContext =
    contextToken.length > 0 && !isComparisonContext(contextToken)
      ? rawContext
      : null;

  return {
    selection,
    context,
    rejectedContext,
    canonicalSearch: serializeCompareQuery({
      styles: selection.styles,
      context,
    }),
  };
}

/**
 * Writes the canonical Compare query, for example
 * `?styles=modern-saas,minimal-clean&context=dashboard-admin`. Commas stay
 * literal so shared links remain readable.
 */
export function serializeCompareQuery({
  styles,
  context,
}: CompareQueryState): string {
  const parts: string[] = [];

  if (styles.length > 0) {
    parts.push(
      `${STYLES_PARAM}=${styles.map((slug) => encodeURIComponent(slug)).join(",")}`,
    );
  }

  if (context !== DEFAULT_COMPARISON_CONTEXT) {
    parts.push(`${CONTEXT_PARAM}=${encodeURIComponent(context)}`);
  }

  return parts.length > 0 ? `?${parts.join("&")}` : "";
}

/**
 * Adds or removes one direction. When the selection is full, adding returns
 * the selection unchanged: the user removes a direction before choosing
 * another.
 */
export function toggleCompareStyle(
  styles: readonly string[],
  slug: string,
): string[] {
  if (styles.includes(slug)) {
    return styles.filter((selected) => selected !== slug);
  }

  if (styles.length >= COMPARE_MAX_STYLES) {
    return [...styles];
  }

  return [...styles, slug];
}
