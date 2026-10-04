import { useEffect, useMemo, useRef, useState, type MouseEvent } from "react";
import { Link, useLocation, useNavigate, useNavigationType } from "react-router";
import {
  COMPARE_MIN_STYLES,
  METHODOLOGY_SECTION_IDS,
  buildComparison,
  normalizedResearchStyles,
  parseCompareQuery,
  serializeCompareQuery,
  toggleCompareStyle,
  type ComparisonContext,
  type ParsedCompareQuery,
  type ResearchStyle,
} from "../../domain/research";
import { APP_ROUTES, getCompareRoute, getMethodologyRoute } from "../../routing/routes";
import { focusInPageTarget } from "../../routing/focusInPageTarget";
import { decodeHashId } from "../../routing/hash";
import { isRestoringDocumentLoad } from "../../routing/scrollRestoration";
import { useDocumentTitle } from "../../routing/useDocumentTitle";
import { FontAwesomeIcon } from "../icons/FontAwesomeIcon";
import { SiteHeader } from "../SiteHeader";
import { CompareCriteria } from "./CompareCriteria";
import { CompareDecision } from "./CompareDecision";
import { CompareEmptyState } from "./CompareEmptyState";
import { CompareGlance } from "./CompareGlance";
import { CompareSetup } from "./CompareSetup";
import { CompareSpecimens } from "./CompareSpecimens";
import { CompareVisualDNA } from "./CompareVisualDNA";
import { usePublishedHeight } from "../usePublishedHeight";
import "../../styles/compare.css";

const STYLES_BY_SLUG: ReadonlyMap<string, ResearchStyle> = new Map(
  normalizedResearchStyles.map((style) => [style.slug, style]),
);
const VALID_SLUGS: ReadonlySet<string> = new Set(STYLES_BY_SLUG.keys());
const SHOWN_VALUE_LIMIT = 40;

const SECTION_LINKS = [
  { href: "#at-a-glance", label: "At a glance" },
  { href: "#same-context", label: "Same context" },
  { href: "#criteria", label: "Criteria" },
  { href: "#visual-dna", label: "Visual DNA" },
  { href: "#decision-summary", label: "Decision summary" },
] as const;

function quoteValue(value: string): string {
  const shown = value.length > SHOWN_VALUE_LIMIT ? `${value.slice(0, SHOWN_VALUE_LIMIT)}...` : value;
  return `"${shown}"`;
}

type CompareLocationState = { compareAdjustments?: string[] } | null;

/**
 * Whether Compare has already rendered in this document. A POP navigation that
 * renders it again is Back or Forward, where the browser's history restoration
 * owns the scroll position; the first render of a document is a direct load or
 * reload (also POP), where the URL fragment decides.
 */
let hasRenderedInDocument = false;

/** Where focus goes once a removal from the At a glance cards has rendered. */
type PendingRemoveFocus =
  | { target: "results"; slug: string | null }
  | { target: "setup"; slug: string };

/**
 * Programmatic focus after a pointer click draws no `:focus-visible` ring, so
 * the element is marked until it loses focus and the stylesheet draws one.
 */
function focusVisibly(element: HTMLElement) {
  element.setAttribute("data-focus-return", "");
  element.addEventListener("blur", () => element.removeAttribute("data-focus-return"), { once: true });
  element.focus({ preventScroll: true });
  element.scrollIntoView({ block: "nearest" });
}

/** Plain-language reasons for every value the URL normalization removed or replaced. */
function describeAdjustments(parsed: ParsedCompareQuery): string[] {
  const seen = new Set<string>();
  const items: string[] = [];

  parsed.selection.rejections.forEach(({ slug, reason }) => {
    const key = `${reason}:${slug}`;

    if (seen.has(key)) return;
    seen.add(key);

    const name = STYLES_BY_SLUG.get(slug)?.name;

    if (reason === "invalid") {
      items.push(`${quoteValue(slug)} is not a style in this catalog, so it was removed.`);
    } else if (reason === "duplicate") {
      items.push(`${name ?? quoteValue(slug)} was listed more than once; the repeat was removed.`);
    } else {
      items.push(`${name ?? quoteValue(slug)} was left out because Compare holds three directions.`);
    }
  });

  if (parsed.rejectedContext) {
    items.push(`The context ${quoteValue(parsed.rejectedContext)} is not recognized, so General is used.`);
  }

  return items;
}

export default function ComparePage() {
  const location = useLocation();
  const navigate = useNavigate();
  const navigationType = useNavigationType();
  const parsed = useMemo(() => parseCompareQuery(location.search, VALID_SLUGS), [location.search]);
  // The normalization notice travels with the history entry it explains, so a later
  // selection (a new entry) clears it and back/forward shows it again where it applies.
  const [dismissedNoticeKey, setDismissedNoticeKey] = useState<string | null>(null);
  const noticeItems = (location.state as CompareLocationState)?.compareAdjustments ?? [];
  const adjustments = dismissedNoticeKey === location.key ? [] : noticeItems;
  // Read during render and written in the mount effect, so StrictMode's repeated
  // effect run still sees this instance as the first render it was.
  const initialEntryRef = useRef({
    hash: location.hash,
    navigationType,
    renderedBefore: hasRenderedInDocument,
  });
  const pageRef = useRef<HTMLDivElement>(null);
  const toggleRefs = useRef(new Map<string, HTMLButtonElement>());
  const removeRefs = useRef(new Map<string, HTMLButtonElement>());
  const contextSelectRef = useRef<HTMLSelectElement>(null);
  const resultsHeadingRef = useRef<HTMLHeadingElement>(null);
  const focusResultsRef = useRef(false);
  const pendingRemoveFocusRef = useRef<PendingRemoveFocus | null>(null);

  const selectedSlugs = parsed.selection.styles;
  const { context } = parsed;
  const selectedStyles = useMemo(
    () => selectedSlugs.flatMap((slug) => {
      const style = STYLES_BY_SLUG.get(slug);
      return style ? [style] : [];
    }),
    [selectedSlugs],
  );
  const comparison = useMemo(
    () => (selectedStyles.length >= COMPARE_MIN_STYLES ? buildComparison(selectedStyles, context) : null),
    [selectedStyles, context],
  );

  useDocumentTitle("Compare");
  usePublishedHeight(pageRef, ":scope > .site-header", "--cmp-header-height");

  // A deep link to a section lands on it once the comparison has rendered. Back and
  // forward do not scroll here: the browser's history restoration decides.
  useEffect(() => {
    const { hash, navigationType: initialType, renderedBefore } = initialEntryRef.current;

    hasRenderedInDocument = true;

    if (initialType === "POP" && (renderedBefore || isRestoringDocumentLoad())) return;

    const targetId = decodeHashId(hash);
    const target = targetId ? document.getElementById(targetId) : null;

    target?.scrollIntoView();
    // Mount only: later query changes keep the reader's scroll position.
  }, []);

  // The URL is the source of truth; rewrite it to the canonical shape and explain what changed.
  // The router also matches "/compare/" and other spellings of the path, so those are rewritten too.
  useEffect(() => {
    if (location.pathname === APP_ROUTES.compare && location.search === parsed.canonicalSearch) return;

    const items = describeAdjustments(parsed);

    navigate(
      { pathname: APP_ROUTES.compare, search: parsed.canonicalSearch, hash: location.hash },
      { replace: true, state: items.length > 0 ? { compareAdjustments: items } : null },
    );
  }, [location.hash, location.pathname, location.search, navigate, parsed]);

  useEffect(() => {
    if (comparison && focusResultsRef.current) {
      focusResultsRef.current = false;
      resultsHeadingRef.current?.focus();
    }
  }, [comparison]);

  // After a removal renders, focus stays where the reader was: on the results
  // while a comparison remains, or visibly on the setup once it disappears.
  useEffect(() => {
    const pending = pendingRemoveFocusRef.current;

    if (!pending) return;
    pendingRemoveFocusRef.current = null;

    if (pending.target === "results") {
      const removeButton = pending.slug ? removeRefs.current.get(pending.slug) : undefined;
      const target = removeButton ?? resultsHeadingRef.current;

      target?.focus({ preventScroll: true });
      // A keyboard user must see where focus went (stacked cards can put it off screen);
      // after a pointer click the page stays still.
      if (target?.matches(":focus-visible")) target.scrollIntoView({ block: "nearest" });
      return;
    }

    const toggle = toggleRefs.current.get(pending.slug);

    if (toggle) focusVisibly(toggle);
  }, [selectedSlugs]);

  // Style changes are history steps; context changes replace the entry so arrowing
  // through the select does not leave one Back stop per option.
  const commit = (
    styles: readonly string[],
    nextContext: ComparisonContext,
    options: { replace?: boolean } = {},
  ) => {
    navigate(getCompareRoute(serializeCompareQuery({ styles, context: nextContext })), options);
  };

  // Section links scroll in place and keep the history entry (and its notice) intact.
  // They write no fragment: with one in the URL, Back to this comparison would land
  // on that section instead of restoring the reading position.
  const handleSectionLink = (event: MouseEvent<HTMLAnchorElement>, href: string) => {
    const target = document.getElementById(href.slice(1));

    if (!target) return;

    event.preventDefault();
    target.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
    focusInPageTarget(target);
  };

  // The card that moves into the removed card's place (or the one before the
  // last) receives focus, so the page does not jump back up to the setup.
  const handleRemove = (slug: string) => {
    const remaining = selectedSlugs.filter((selected) => selected !== slug);
    const removedIndex = selectedSlugs.indexOf(slug);

    pendingRemoveFocusRef.current = remaining.length >= COMPARE_MIN_STYLES
      ? { target: "results", slug: remaining[Math.min(removedIndex, remaining.length - 1)] ?? null }
      : { target: "setup", slug };
    commit(remaining, context);
  };

  const handleDismissNotice = () => {
    setDismissedNoticeKey(location.key);
    // Clearing the entry's state keeps the notice dismissed after a reload.
    navigate(
      { pathname: APP_ROUTES.compare, search: location.search, hash: location.hash },
      { replace: true, state: null },
    );
    // The dismiss button unmounts; focus moves to the next control instead of the page body.
    contextSelectRef.current?.focus();
  };

  return (
    <div className="site-page cmp-page" ref={pageRef}>
      <SiteHeader />
      <main className="cmp-main" id="main">
        <header className="cmp-hero">
          <div className="cmp-hero-copy">
            <span className="cmp-kicker">Contextual comparison</span>
            <h1>Compare directions</h1>
            <p>
              Put two or three interface directions side by side on the same product context. The comparison explains
              trade-offs and when to choose each direction; it never names a universal winner.
            </p>
            <Link className="cmp-text-link" to={getMethodologyRoute(METHODOLOGY_SECTION_IDS.comparisonRules)}>
              How comparison works
              <FontAwesomeIcon name="arrow-right" size={14} />
            </Link>
          </div>
          <ul aria-label="Comparison rules" className="cmp-hero-rules">
            <li>
              <span aria-hidden="true" className="cmp-rule-icon">
                <FontAwesomeIcon name="scale-balanced" size={18} />
              </span>
              <span>
                <strong>Trade-offs, not rankings</strong>
                <span className="cmp-rule-text">
                  Guidance is conditional: choose a direction when its strengths match the context.
                </span>
              </span>
            </li>
            <li>
              <span aria-hidden="true" className="cmp-rule-icon">
                <FontAwesomeIcon name="table-columns" size={18} />
              </span>
              <span>
                <strong>Same scenario for every style</strong>
                <span className="cmp-rule-text">
                  Specimens share content, data, and tasks; only the treatment changes.
                </span>
              </span>
            </li>
            <li>
              <span aria-hidden="true" className="cmp-rule-icon">
                <FontAwesomeIcon name="hourglass-half" size={18} />
              </span>
              <span>
                <strong>Missing research stays visible</strong>
                <span className="cmp-rule-text">
                  Values without research show as not evaluated, never as a neutral level.
                </span>
              </span>
            </li>
          </ul>
        </header>

        <div className={adjustments.length > 0 ? "cmp-adjustment has-message" : "cmp-adjustment"}>
          <div className="cmp-adjustment-body" role="status">
            {adjustments.length > 0 ? (
              <>
                <FontAwesomeIcon name="circle-info" size={16} />
                <div>
                  <p className="cmp-adjustment-title">This comparison link was adjusted.</p>
                  <ul>
                    {adjustments.map((item) => <li key={item}>{item}</li>)}
                  </ul>
                </div>
              </>
            ) : null}
          </div>
          {adjustments.length > 0 ? (
            <button
              aria-label="Dismiss link adjustment message"
              className="cmp-icon-button"
              onClick={handleDismissNotice}
              type="button"
            >
              <FontAwesomeIcon name="xmark" size={16} />
            </button>
          ) : null}
        </div>

        <CompareSetup
          context={context}
          contextSelectRef={contextSelectRef}
          onContextChange={(nextContext) => commit(selectedSlugs, nextContext, { replace: true })}
          onToggleStyle={(slug) => commit(toggleCompareStyle(selectedSlugs, slug), context)}
          selectedSlugs={selectedSlugs}
          styles={normalizedResearchStyles}
          toggleRefs={toggleRefs}
        />

        {comparison ? (
          <>
            <nav aria-label="Comparison sections" className="cmp-section-nav">
              {SECTION_LINKS.map((link) => (
                <a href={link.href} key={link.href} onClick={(event) => handleSectionLink(event, link.href)}>
                  {link.label}
                </a>
              ))}
            </nav>
            <CompareGlance
              comparison={comparison}
              headingRef={resultsHeadingRef}
              onRemove={handleRemove}
              removeRefs={removeRefs}
            />
            <CompareSpecimens styles={comparison.styles} />
            <CompareCriteria comparison={comparison} />
            <CompareVisualDNA comparison={comparison} />
            <CompareDecision comparison={comparison} />
          </>
        ) : (
          <CompareEmptyState
            context={context}
            onSuggestionFollow={() => {
              focusResultsRef.current = true;
            }}
            selectedStyles={selectedStyles}
            stylesBySlug={STYLES_BY_SLUG}
          />
        )}
      </main>
    </div>
  );
}
