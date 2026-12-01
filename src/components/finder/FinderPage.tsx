import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import {
  FINDER_CONSTRAINT_LABELS,
  FINDER_PRIORITY_LABELS,
  MAX_FINDER_PRIORITIES,
  USAGE_CONTEXT_LABELS,
  findDirections,
  normalizedResearchStyles,
  parseFinderQuery,
  serializeFinderQuery,
  type FinderQueryRejection,
  type FinderQueryState,
  type ParsedFinderQuery,
} from "../../domain/research";
import { APP_ROUTES, getFinderRoute } from "../../routing/routes";
import { useDocumentTitle } from "../../routing/useDocumentTitle";
import { useOptimisticSearch } from "../../routing/useOptimisticSearch";
import { FontAwesomeIcon } from "../icons/FontAwesomeIcon";
import { LinkAdjustmentNotice } from "../research/LinkAdjustmentNotice";
import { SiteHeader } from "../SiteHeader";
import { usePublishedHeight } from "../usePublishedHeight";
import { useRevealFocusBelowChrome } from "../useRevealFocusBelowChrome";
import { FinderResults } from "./FinderResults";
import { FinderSetup } from "./FinderSetup";
// Finder is Compare's sibling: it shares Compare's form controls, notice, cards, and tokens.
import "../../styles/compare.css";
import "../../styles/finder.css";

const PINNED_CHROME = [".fnd-page > .site-header"] as const;
const SHOWN_VALUE_LIMIT = 40;

/** The SPEC3 section 60 case, as a worked example for an empty page. */
const EXAMPLE: FinderQueryState = {
  answers: {
    productType: "dashboard-admin",
    usageContexts: ["frequent-daily-use", "long-session", "data-heavy", "task-heavy"],
    priorities: ["accessibility", "information-density", "scalability"],
    constraints: ["data-heavy"],
  },
  platform: null,
};

type FinderLocationState = { finderAdjustments?: string[] } | null;

const PARAM_NAMES: Record<string, string> = {
  product: "product type",
  platform: "platform",
  usage: "usage context",
  priorities: "priority",
  constraints: "constraint",
};

const VALUE_LABELS: Readonly<Record<string, string>> = {
  ...USAGE_CONTEXT_LABELS,
  ...FINDER_CONSTRAINT_LABELS,
  ...FINDER_PRIORITY_LABELS,
};

function describeRejection({ param, reason, value }: FinderQueryRejection): string {
  const shown = `"${value.length > SHOWN_VALUE_LIMIT ? `${value.slice(0, SHOWN_VALUE_LIMIT)}...` : value}"`;
  const name = PARAM_NAMES[param] ?? param;

  switch (reason) {
    case "invalid":
      return `${shown} is not a supported ${name}, so it was removed.`;
    case "over-limit":
      return param === "priorities"
        ? `${VALUE_LABELS[value] ?? shown} was left out because Finder takes ${MAX_FINDER_PRIORITIES} priorities.`
        : `${shown} was left out because Finder takes one ${name}.`;
    case "needs-product":
      return `The ${name} selection was removed because the link has no supported product type.`;
  }
}

/** Plain-language reasons for every value the URL normalization removed. */
function describeAdjustments({ rejections }: ParsedFinderQuery): string[] {
  return [...new Set(rejections.map(describeRejection))];
}

export default function FinderPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { search, navigateSearch } = useOptimisticSearch();
  const parsed = useMemo(() => parseFinderQuery(search), [search]);
  const { state } = parsed;
  const result = useMemo(
    () => (state ? findDirections(normalizedResearchStyles, state.answers, state.platform) : null),
    [state],
  );
  // The notice travels with the history entry it explains; the next answer clears it.
  const [dismissedNoticeKey, setDismissedNoticeKey] = useState<string | null>(null);
  const noticeItems = (location.state as FinderLocationState)?.finderAdjustments ?? [];
  const adjustments = dismissedNoticeKey === location.key ? [] : noticeItems;
  const pageRef = useRef<HTMLDivElement>(null);
  const productSelectRef = useRef<HTMLSelectElement>(null);
  const resultsHeadingRef = useRef<HTMLHeadingElement>(null);

  useDocumentTitle("Finder");
  usePublishedHeight(pageRef, ":scope > .site-header", "--cmp-header-height", { pinnedOnly: true });
  usePublishedHeight(pageRef, ".fnd-setup", "--fnd-setup-height");
  useRevealFocusBelowChrome(pageRef, PINNED_CHROME);

  // The URL is the source of truth; rewrite it to the canonical shape and explain what changed.
  useEffect(() => {
    // A requested query that has not rendered yet is already canonical.
    if (search !== location.search) return;
    if (location.pathname === APP_ROUTES.finder && location.search === parsed.canonicalSearch) return;

    const items = describeAdjustments(parsed);

    navigate(
      { pathname: APP_ROUTES.finder, search: parsed.canonicalSearch, hash: location.hash },
      { replace: true, state: items.length > 0 ? { finderAdjustments: items } : null },
    );
  }, [location.hash, location.pathname, location.search, navigate, parsed, search]);

  // Every answer replaces the entry: the URL stays shareable, and one Back leaves Finder.
  const handleChange = (next: FinderQueryState | null) => {
    navigateSearch(getFinderRoute(next ? serializeFinderQuery(next) : ""), { replace: true });
    // Start over unmounts its own button, so focus moves to the first step.
    if (!next) productSelectRef.current?.focus();
  };

  const handleDismissNotice = () => {
    setDismissedNoticeKey(location.key);
    navigate(
      { pathname: APP_ROUTES.finder, search, hash: location.hash },
      { replace: true, state: null },
    );
    productSelectRef.current?.focus();
  };

  const handleShowResults = () => {
    const heading = resultsHeadingRef.current;
    if (!heading) return;

    heading.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
    heading.focus({ preventScroll: true });
  };

  return (
    <div className="site-page cmp-page fnd-page" ref={pageRef}>
      <SiteHeader />
      <main className="cmp-main" id="main">
        <header className="cmp-hero">
          <span className="cmp-kicker">Finder</span>
          <h1>Find a direction</h1>
          <p>Describe the product. Finder explains which directions fit, where, and what each one costs.</p>
        </header>

        <LinkAdjustmentNotice
          items={adjustments}
          onDismiss={handleDismissNotice}
          title="This Finder link was adjusted."
        />

        <div className="fnd-layout">
          <FinderSetup
            onChange={handleChange}
            onShowResults={handleShowResults}
            productSelectRef={productSelectRef}
            state={state}
          />
          {result ? (
            <FinderResults headingRef={resultsHeadingRef} result={result} />
          ) : (
            <section aria-labelledby="fnd-empty-title" className="cmp-empty fnd-empty">
              <div className="cmp-empty-intro">
                <span aria-hidden="true" className="cmp-empty-icon">
                  <FontAwesomeIcon name="compass" size={22} />
                </span>
                <div>
                  <h2 id="fnd-empty-title">Start with what you are building</h2>
                  <p>Only the product type is required. Usage, priorities, and limits refine the result.</p>
                </div>
              </div>
              <Link className="cmp-text-link" replace to={getFinderRoute(serializeFinderQuery(EXAMPLE))}>
                See an example: a data-heavy admin dashboard
                <FontAwesomeIcon name="arrow-right" size={14} />
              </Link>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}
