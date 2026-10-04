import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { Link, useLocation, useNavigate, useNavigationType, useParams } from "react-router";
import { designStyles, type DesignStyle } from "../../data/designStyles";
import { ResearchDossier } from "../dossiers/ResearchDossier";
import { FontAwesomeIcon, type FontAwesomeIconName } from "../icons/FontAwesomeIcon";
import { NotFoundPage } from "../NotFoundPage";
import { SiteNav, SkipLink } from "../SiteHeader";
import { StylePreview } from "../StylePreview";
import {
  CLASSIFICATION_LABELS,
  DEFAULT_EXPLORER_FILTERS,
  DIMENSION_LEVEL_LABELS,
  ERA_LABELS,
  MATURITY_LABELS,
  CONTENT_STATUS_LABELS,
  PRODUCT_FIT_LEVEL_LABELS,
  PRODUCT_FIT_TONES,
  PRODUCT_TYPE_LABELS,
  REVIEW_STATUS_LABELS,
  filterResearchStyles,
  getAvailableClassifications,
  getAvailableExplorerFilters,
  normalizedResearchStyles,
  parseExplorerFilters,
  getContentStatusAnchorId,
  serializeCompareQuery,
  serializeExplorerFilters,
  type ExplorerFilterOptions,
  type ExplorerFilterState,
  type ExplorerClassification,
  type LevelTone,
  type ProductFitLevel,
} from "../../domain/research";
import {
  APP_ROUTES,
  getCompareRoute,
  getMethodologyRoute,
  getStyleRoute,
} from "../../routing/routes";
import { isRestoringDocumentLoad } from "../../routing/scrollRestoration";
import { SITE_NAME, useDocumentTitle } from "../../routing/useDocumentTitle";
import "../../styles/styleDossierTokens.css";
import "../../App.css";
import "../../styles/workspace.css";

const tagFilters = ["All", ...Array.from(new Set(designStyles.flatMap((style) => style.tags))).sort()];
const classificationFilters: ExplorerClassification[] = [
  "all",
  ...getAvailableClassifications(normalizedResearchStyles),
];
const explorerFilterOptions = getAvailableExplorerFilters(normalizedResearchStyles);
const classificationDetails: Record<Exclude<ExplorerClassification, "all">, {
  description: string;
  icon: FontAwesomeIconName;
  tone: string;
}> = {
  "interface-direction": {
    description: "The way information is organized and user flows.",
    icon: "bars-filter",
    tone: "violet",
  },
  "visual-aesthetic": {
    description: "The visual tone, mood, and styling approach.",
    icon: "flask",
    tone: "rose",
  },
  "design-language": {
    description: "The system of visual rules and patterns.",
    icon: "code-branch",
    tone: "green",
  },
  "historical-movement": {
    description: "Design movements and historical context.",
    icon: "building",
    tone: "orange",
  },
  "interface-pattern": {
    description: "Common interaction models and behaviors.",
    icon: "gear",
    tone: "blue",
  },
};
const shortcutModifier =
  typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent) ? "⌘" : "Ctrl";

const tagTextByStyleId = new Map(designStyles.map((style) => [style.id, style.tags.join(" ")]));

function getStyleTagText(style: { id: string }) {
  return tagTextByStyleId.get(style.id) ?? "";
}

function pluralize(count: number, singular: string, plural: string) {
  return `${count} ${count === 1 ? singular : plural}`;
}

function AppHeader({
  activeFilterCount,
  isSearchOpen,
  query,
  onOpenSearch,
}: {
  activeFilterCount: number;
  isSearchOpen: boolean;
  query: string;
  onOpenSearch: () => void;
}) {
  return (
    <header className="app-header">
      <SkipLink />
      <SkipLink label="Skip to dossier" targetId="dossier-title" />
      <Link className="brand-lockup" to={APP_ROUTES.landing}>
        <span className="brand-mark" aria-hidden="true">UI</span>
        <span className="brand-name">{SITE_NAME}</span>
      </Link>

      <SiteNav className="app-header-nav" />

      <button
        aria-controls={isSearchOpen ? "style-search-dialog" : undefined}
        aria-expanded={isSearchOpen}
        aria-haspopup="dialog"
        className={`search-trigger ${activeFilterCount > 0 ? "has-active-filters" : ""}`}
        onClick={onOpenSearch}
        type="button"
      >
        <FontAwesomeIcon name="magnifying-glass" size={17} />
        <span className="search-trigger-copy">{query || "Search styles..."}</span>
        {activeFilterCount > 0 && (
          <span className="search-filter-count">
            {activeFilterCount}
            <span className="visually-hidden"> {activeFilterCount === 1 ? "filter" : "filters"} active</span>
          </span>
        )}
        <kbd aria-hidden="true">{shortcutModifier} K</kbd>
      </button>
    </header>
  );
}

function FilterChipGroup({
  label,
  onChange,
  options,
  value,
}: {
  label: string;
  onChange: (value: string) => void;
  options: readonly { value: string; label: string }[];
  value: string;
}) {
  return (
    <div className="command-filter-group">
      <h3>{label}</h3>
      <div className="command-filter-options" role="group" aria-label={`${label} filter`}>
        {options.map((option) => (
          <button
            aria-pressed={value === option.value}
            className={`command-filter-option ${value === option.value ? "is-active" : ""}`}
            key={option.value}
            onClick={() => onChange(option.value)}
            type="button"
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function CommandPalette({
  filterOptions,
  filteredStylesCount,
  filters,
  isOpen,
  onClearFilters,
  onClose,
  onFilterChange,
}: {
  filterOptions: ExplorerFilterOptions;
  filteredStylesCount: number;
  filters: ExplorerFilterState;
  isOpen: boolean;
  onClearFilters: () => void;
  onClose: () => void;
  onFilterChange: (updates: Partial<ExplorerFilterState>) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  // The URL owns the canonical (trimmed) query, but it updates asynchronously.
  // A local draft keeps every keystroke, including spaces, while the URL catches up.
  const [queryDraft, setQueryDraft] = useState(filters.query);
  const [syncedQuery, setSyncedQuery] = useState(filters.query);

  if (filters.query !== syncedQuery) {
    setSyncedQuery(filters.query);

    if (filters.query !== queryDraft.trim()) {
      setQueryDraft(filters.query);
    }
  }

  useEffect(() => {
    if (!isOpen) return;

    // Opened with the keyboard shortcut, nothing was focused: return to the search trigger instead.
    const previous = document.activeElement;
    const returnFocusTo = previous instanceof HTMLElement && previous !== document.body
      ? previous
      : document.querySelector<HTMLElement>(".search-trigger");
    const focusFrame = window.requestAnimationFrame(() => inputRef.current?.focus());
    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    root.style.overflow = "hidden";

    return () => {
      window.cancelAnimationFrame(focusFrame);
      root.style.overflow = previousOverflow;
      returnFocusTo?.focus();
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const trapFocus = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Tab" || !panelRef.current) return;

    const focusable = Array.from(
      panelRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), input:not([disabled]), select:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
      ),
    );
    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (!first || !last) return;

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  const availableClassifications = classificationFilters.filter(
    (classification): classification is Exclude<ExplorerClassification, "all"> => classification !== "all",
  );

  return (
    <div
      id="style-search-dialog"
      aria-label="Style search and filters"
      aria-modal="true"
      className="search-overlay"
      onMouseDown={(event) => {
        if (event.target !== event.currentTarget) return;
        event.preventDefault();
        onClose();
      }}
      role="dialog"
    >
      <div className="command-panel" onKeyDown={trapFocus} ref={panelRef}>
        <div className="command-search-box">
          <FontAwesomeIcon name="magnifying-glass" size={18} />
          <input
            ref={inputRef}
            aria-label="Search styles, aliases, classifications"
            onChange={(event) => {
              setQueryDraft(event.target.value);
              onFilterChange({ query: event.target.value });
            }}
            placeholder="Search styles, aliases, classifications..."
            type="search"
            value={queryDraft}
          />
          <button aria-label="Close search" className="command-close" onClick={onClose} type="button">
            <FontAwesomeIcon name="xmark" size={16} />
          </button>
        </div>

        <div className="command-scroll">
          <section className="command-section" aria-labelledby="primary-category-title">
            <div className="command-section-heading">
              <div>
                <span className="command-eyebrow">Browse by</span>
                <h2 id="primary-category-title">Primary categories</h2>
              </div>
              <span className="command-section-count">{availableClassifications.length} categories</span>
            </div>
            <div className="command-category-grid">
              {availableClassifications.map((classification) => {
                const detail = classificationDetails[classification];
                const isActive = filters.classification === classification;

                return (
                  <button
                    aria-pressed={isActive}
                    className={`command-category ${isActive ? "is-active" : ""}`}
                    key={classification}
                    onClick={() => onFilterChange({ classification })}
                    type="button"
                  >
                    <span className={`command-icon command-icon-${detail.tone}`}>
                      <FontAwesomeIcon name={detail.icon} size={17} />
                    </span>
                    <span className="command-category-copy">
                      <strong>{CLASSIFICATION_LABELS[classification]}</strong>
                      <small>{detail.description}</small>
                    </span>
                    {isActive && <FontAwesomeIcon className="command-selected-icon" name="circle-check" size={15} />}
                  </button>
                );
              })}
            </div>
          </section>

          <section className="command-section command-tags-section" aria-labelledby="popular-tags-title">
            <div className="command-section-heading">
              <div>
                <span className="command-eyebrow">Refine the catalog</span>
                <h2 id="popular-tags-title">Popular tags</h2>
              </div>
              <span className="command-section-count">{tagFilters.length - 1} tags</span>
            </div>
            <div className="command-tag-grid">
              {tagFilters.map((tag) => {
                const isActive = filters.tag === tag;

                return (
                  <button
                    aria-pressed={isActive}
                    className={`command-tag ${isActive ? "is-active" : ""}`}
                    key={tag}
                    onClick={() => onFilterChange({ tag })}
                    type="button"
                  >
                    <span>{tag === "All" ? "All tags" : tag}</span>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="command-section" aria-labelledby="secondary-filters-title">
            <div className="command-section-heading">
              <div>
                <span className="command-eyebrow">Narrow the research set</span>
                <h2 id="secondary-filters-title">Secondary filters</h2>
              </div>
              <span className="command-section-count">URL-shareable</span>
            </div>
            <div className="command-filter-grid">
              <FilterChipGroup
                label="Era"
                onChange={(era) => onFilterChange({ era: era as ExplorerFilterState["era"] })}
                options={[
                  { value: "all", label: "All eras" },
                  ...filterOptions.eras.map((era) => ({ value: era, label: ERA_LABELS[era] })),
                ]}
                value={filters.era}
              />
              <FilterChipGroup
                label="Density"
                onChange={(density) => onFilterChange({ density: density as ExplorerFilterState["density"] })}
                options={[
                  { value: "all", label: "All densities" },
                  ...filterOptions.densities.map((level) => ({ value: level, label: DIMENSION_LEVEL_LABELS[level] })),
                ]}
                value={filters.density}
              />
              <FilterChipGroup
                label="Visual weight"
                onChange={(visualWeight) => onFilterChange({ visualWeight: visualWeight as ExplorerFilterState["visualWeight"] })}
                options={[
                  { value: "all", label: "All weights" },
                  ...filterOptions.visualWeights.map((level) => ({ value: level, label: DIMENSION_LEVEL_LABELS[level] })),
                ]}
                value={filters.visualWeight}
              />
              <FilterChipGroup
                label="Production maturity"
                onChange={(maturity) => onFilterChange({ maturity: maturity as ExplorerFilterState["maturity"] })}
                options={[
                  { value: "all", label: "All maturity" },
                  ...filterOptions.maturities.map((level) => ({ value: level, label: MATURITY_LABELS[level] })),
                ]}
                value={filters.maturity}
              />
            </div>
          </section>
        </div>

        <footer className="command-footer">
          <span aria-live="polite">
            <strong>{filteredStylesCount}</strong> {filteredStylesCount === 1 ? "style matches" : "styles match"}
          </span>
          <div className="command-footer-actions">
            {filters.query.trim() || filters.tag !== "All" || filters.classification !== "all" || filters.era !== "all" || filters.density !== "all" || filters.visualWeight !== "all" || filters.maturity !== "all" ? (
              <button
                className="command-clear"
                onClick={() => {
                  onClearFilters();
                  inputRef.current?.focus();
                }}
                type="button"
              >
                Clear filters
              </button>
            ) : null}
            <span className="command-key-hint"><kbd>Esc</kbd> to close</span>
          </div>
        </footer>
      </div>
    </div>
  );
}

function StyleCatalog({
  activeFilterCount,
  filteredStyles,
  onClearFilters,
  onSelect,
  selectedId,
}: {
  activeFilterCount: number;
  filteredStyles: DesignStyle[];
  onClearFilters: () => void;
  onSelect: (id: string) => void;
  selectedId: string;
}) {
  return (
    <aside className="catalog-panel" aria-label="Style catalog">
      <div className="panel-title-row">
        <div>
          <h2>Style catalog</h2>
          <p aria-live="polite">
            {filteredStyles.length === designStyles.length
              ? `All ${pluralize(designStyles.length, "style", "styles")}`
              : `${filteredStyles.length} of ${pluralize(designStyles.length, "style", "styles")} shown`}
          </p>
        </div>
      </div>

      {filteredStyles.length > 0 ? (
        <div className="style-list">
          {filteredStyles.map((style) => (
            <button
              aria-pressed={selectedId === style.id}
              className={`style-row ${selectedId === style.id ? "is-active" : ""}`}
              key={style.id}
              onClick={() => onSelect(style.id)}
              type="button"
            >
              <StylePreview style={style} />
              <span className="style-row-copy">
                <strong>{style.name}</strong>
                <small>{style.feeling.slice(0, 2).join(" / ")}</small>
              </span>
            </button>
          ))}
        </div>
      ) : (
        <div className="catalog-empty" role="status" aria-live="polite">
          <strong>No matching UI direction found.</strong>
          <p>Try a broader keyword or classification.</p>
          {activeFilterCount > 0 && (
            <button className="catalog-empty-action" onClick={onClearFilters} type="button">
              Clear all filters
            </button>
          )}
        </div>
      )}
    </aside>
  );
}

const researchStylesById = new Map(normalizedResearchStyles.map((style) => [style.id, style]));

/** Rail badge classes for the shared fit tones (shape markers keep them distinct without color). */
const railToneClass: Record<LevelTone, string> = {
  strong: "strong",
  positive: "strong",
  neutral: "neutral",
  caution: "caution",
  negative: "avoid",
  muted: "unknown",
  missing: "unknown",
};

const strongFitLevels = new Set<ProductFitLevel>(["excellent", "high"]);
// Caution levels in order of severity, strongest warning first.
const cautionFitOrder: readonly ProductFitLevel[] = ["not-recommended", "low", "use-selectively"];
const RAIL_CAUTION_LIMIT = 3;

function FitBadge({ level }: { level: ProductFitLevel }) {
  return <span className={`rail-fit-badge is-${railToneClass[PRODUCT_FIT_TONES[level]]}`}>{PRODUCT_FIT_LEVEL_LABELS[level]}</span>;
}

function DecisionRail({ style }: { style: DesignStyle }) {
  const research = researchStylesById.get(style.id);

  if (!research) {
    return null;
  }

  const strongFits = research.productFit.filter(({ level }) => strongFitLevels.has(level)).slice(0, 4);
  const allCautionFits = research.productFit
    .filter(({ level }) => cautionFitOrder.includes(level))
    .sort((a, b) => cautionFitOrder.indexOf(a.level) - cautionFitOrder.indexOf(b.level));
  const cautionFits = allCautionFits.slice(0, RAIL_CAUTION_LIMIT);
  const hiddenCautionCount = allCautionFits.length - cautionFits.length;
  const isEvaluated = research.productFit.some(({ level }) => level !== "not-evaluated");
  const compareTargets = research.relationships
    .map(({ targetStyleId }) => researchStylesById.get(targetStyleId))
    .filter((target): target is NonNullable<typeof target> => Boolean(target))
    .slice(0, 3);

  return (
    <aside className="decision-panel" aria-label="Decision guide">
      <div className="panel-title-row">
        <div>
          <h2>Decision guide</h2>
          <p>Product fit from the research record</p>
        </div>
      </div>

      {isEvaluated ? (
        <>
          <section className="rail-section">
            <h3>Strongest contexts</h3>
            {strongFits.length > 0 ? (
              <ul className="rail-fit-list">
                {strongFits.map((fit) => (
                  <li key={fit.productType}>
                    <div className="rail-fit-head">
                      <strong>{PRODUCT_TYPE_LABELS[fit.productType]}</strong>
                      <FitBadge level={fit.level} />
                    </div>
                    <p>{fit.reason}</p>
                    <Link
                      className="rail-link"
                      to={getCompareRoute(serializeCompareQuery({ styles: [research.id], context: fit.productType }))}
                    >
                      Compare in this context
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="rail-note">No context reaches a high fit; this direction works as an accent rather than a full system.</p>
            )}
          </section>

          {cautionFits.length > 0 && (
            <section className="rail-section">
              <h3>Use with care</h3>
              <ul className="rail-fit-list">
                {cautionFits.map((fit) => (
                  <li key={fit.productType}>
                    <div className="rail-fit-head">
                      <strong>{PRODUCT_TYPE_LABELS[fit.productType]}</strong>
                      <FitBadge level={fit.level} />
                    </div>
                    <p>{fit.conditions[0] ?? fit.reason}</p>
                  </li>
                ))}
              </ul>
              {hiddenCautionCount > 0 && (
                <a className="rail-link" href={`#normalized-${research.id}-product-fit`}>
                  {hiddenCautionCount} more {hiddenCautionCount === 1 ? "context" : "contexts"} in Product fit
                </a>
              )}
            </section>
          )}
        </>
      ) : (
        <section className="rail-section">
          <h3>Product fit</h3>
          <p className="rail-note">
            Product fit has not been evaluated for this record yet, so no context recommendation is shown.
          </p>
        </section>
      )}

      {compareTargets.length > 0 && (
        <section className="rail-section">
          <h3>Compare next</h3>
          <ul className="rail-compare-list">
            {compareTargets.map((target) => (
              <li key={target.id}>
                <Link to={getCompareRoute(serializeCompareQuery({ styles: [research.id, target.id], context: "general" }))}>
                  {research.name} vs {target.name}
                  <FontAwesomeIcon name="arrow-right" size={13} />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="rail-section">
        <h3>Research status</h3>
        <p className="rail-note">
          <span className="rail-status">{CONTENT_STATUS_LABELS[research.review.contentStatus]}</span>
          {" "}
          Review gate: {REVIEW_STATUS_LABELS[research.review.reviewStatus].toLowerCase()}.
          {" "}
          <Link className="rail-link" to={getMethodologyRoute(getContentStatusAnchorId(research.review.contentStatus))}>
            What this means
          </Link>
        </p>
      </section>
    </aside>
  );
}

function isTextInputTarget(target: EventTarget | null) {
  return target instanceof Element && !!target.closest("input, textarea, select, [contenteditable='true']");
}

function getScrollableTarget(target: EventTarget | null) {
  if (!(target instanceof Element)) return document.scrollingElement;

  let current: Element | null = target;

  while (current && current !== document.body) {
    const style = window.getComputedStyle(current);
    const canScrollY = /(auto|scroll)/.test(style.overflowY) && current.scrollHeight > current.clientHeight;
    const canScrollX = /(auto|scroll)/.test(style.overflowX) && current.scrollWidth > current.clientWidth;

    if (canScrollY || canScrollX) {
      return current;
    }

    current = current.parentElement;
  }

  return document.scrollingElement;
}

/**
 * Desktop "touch" feel for the workspace: drag-to-scroll with the mouse and a
 * halo that follows the pointer. The halo moves through a DOM ref, never React
 * state, so pointer movement does not re-render the workspace. The native
 * cursor stays visible, and text selection is only paused during a real drag.
 */
function useTouchPointer(active: boolean) {
  const [enabled, setEnabled] = useState(false);
  const haloRef = useRef<HTMLSpanElement>(null);
  const dragRef = useRef({
    active: false,
    moved: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    locked: false,
    scroller: null as Element | null,
  });
  const suppressClickRef = useRef(false);
  const finePointerRef = useRef(false);

  useEffect(() => {
    const finePointerQuery = window.matchMedia("(hover: hover) and (pointer: fine)");

    const syncPointerMode = () => {
      const next = active && finePointerQuery.matches;
      finePointerRef.current = next;
      setEnabled(next);
    };

    syncPointerMode();
    finePointerQuery.addEventListener("change", syncPointerMode);

    return () => {
      finePointerQuery.removeEventListener("change", syncPointerMode);
      document.documentElement.classList.remove("is-drag-scrolling");
    };
  }, [active]);

  const moveHalo = (x: number, y: number) => {
    const halo = haloRef.current;
    if (!halo) return;

    halo.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    halo.classList.add("is-visible");
  };

  const setHaloPressed = (pressed: boolean) => {
    haloRef.current?.classList.toggle("is-pressed", pressed);
  };

  const endDrag = () => {
    dragRef.current = { ...dragRef.current, active: false, moved: false, pointerId: -1 };
    document.documentElement.classList.remove("is-drag-scrolling");
    setHaloPressed(false);
  };

  const handlers = {
    onPointerMove: (event: ReactPointerEvent<HTMLElement>) => {
      const isDesktopPointer = finePointerRef.current && event.pointerType === "mouse";

      if (isDesktopPointer) {
        moveHalo(event.clientX, event.clientY);
      }

      const drag = dragRef.current;
      if (!isDesktopPointer || !drag.active || drag.locked || drag.pointerId !== event.pointerId) return;

      const deltaX = event.clientX - drag.lastX;
      const deltaY = event.clientY - drag.lastY;
      const totalMove = Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY);

      if (totalMove > 5) {
        if (!drag.moved) {
          // A real drag scrolls instead of selecting: drop any selection it started.
          document.documentElement.classList.add("is-drag-scrolling");
          window.getSelection()?.removeAllRanges();
        }

        drag.moved = true;
        if (!event.currentTarget.hasPointerCapture(event.pointerId)) {
          event.currentTarget.setPointerCapture(event.pointerId);
        }
        event.preventDefault();
        const scroller = drag.scroller;
        if (scroller) {
          scroller.scrollLeft -= deltaX;
          scroller.scrollTop -= deltaY;
        }
      }

      drag.lastX = event.clientX;
      drag.lastY = event.clientY;
    },
    onPointerDown: (event: ReactPointerEvent<HTMLElement>) => {
      const isDesktopPointer = finePointerRef.current && event.pointerType === "mouse" && event.button === 0;
      const isTouchPointer = event.pointerType === "touch";

      if (!isDesktopPointer && !isTouchPointer) return;

      dragRef.current = {
        active: isDesktopPointer,
        moved: false,
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        lastX: event.clientX,
        lastY: event.clientY,
        locked: isTextInputTarget(event.target),
        scroller: getScrollableTarget(event.target),
      };

      if (isDesktopPointer) {
        moveHalo(event.clientX, event.clientY);
        setHaloPressed(true);
      }
    },
    onPointerUp: (event: ReactPointerEvent<HTMLElement>) => {
      const isDesktopPointer = finePointerRef.current && event.pointerType === "mouse";

      if (dragRef.current.moved) {
        suppressClickRef.current = true;
        window.setTimeout(() => {
          suppressClickRef.current = false;
        }, 0);
      }

      if (isDesktopPointer && event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }

      endDrag();
    },
    onPointerCancel: (event: ReactPointerEvent<HTMLElement>) => {
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }

      endDrag();
    },
    onPointerLeave: () => {
      if (!dragRef.current.active) {
        haloRef.current?.classList.remove("is-visible", "is-pressed");
      }
    },
    onClickCapture: (event: ReactMouseEvent<HTMLElement>) => {
      if (!suppressClickRef.current) return;

      event.preventDefault();
      event.stopPropagation();
    },
  };

  const feedback = enabled ? (
    <div className="pointer-feedback" aria-hidden="true">
      <span className="touch-cursor" ref={haloRef}>
        <span className="touch-cursor-ring" />
      </span>
    </div>
  ) : null;

  return { feedback, handlers };
}

export default function ResearchWorkspace() {
  const { slug } = useParams<{ slug?: string }>();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const location = useLocation();
  const routerNavigate = useNavigate();
  const filters = useMemo(
    () => parseExplorerFilters(location.search, tagFilters),
    [location.search],
  );

  const isUnknownSlug = Boolean(slug) && !designStyles.some((style) => style.id === slug);

  useEffect(() => {
    if (isUnknownSlug) return;

    const canonicalSearch = serializeExplorerFilters(filters);

    if (location.search !== canonicalSearch) {
      routerNavigate(
        { pathname: location.pathname, search: canonicalSearch },
        { replace: true },
      );
    }
  }, [filters, isUnknownSlug, location.pathname, location.search, routerNavigate]);

  useEffect(() => {
    const handleSearchShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setIsSearchOpen(true);
        return;
      }

      if (event.key === "Escape" && isSearchOpen) {
        event.preventDefault();
        setIsSearchOpen(false);
      }
    };

    document.addEventListener("keydown", handleSearchShortcut);
    return () => document.removeEventListener("keydown", handleSearchShortcut);
  }, [isSearchOpen]);

  const filteredStyles = useMemo(() => {
    const normalizedIds = new Set(
      filterResearchStyles(normalizedResearchStyles, filters, getStyleTagText)
        .map(({ id }) => id),
    );

    return designStyles.filter((style) =>
      normalizedIds.has(style.id)
      && (filters.tag === "All" || style.tags.includes(filters.tag)),
    );
  }, [filters]);

  const activeFilterCount = Number(Boolean(filters.query.trim()))
    + Number(filters.tag !== "All")
    + Number(filters.classification !== "all")
    + Number(filters.era !== "all")
    + Number(filters.density !== "all")
    + Number(filters.visualWeight !== "all")
    + Number(filters.maturity !== "all");

  const clearExplorerFilters = () => {
    updateExplorerFilters(DEFAULT_EXPLORER_FILTERS);
  };

  const updateExplorerFilters = (updates: Partial<ExplorerFilterState>) => {
    const nextFilters = { ...filters, ...updates };
    const nextSearch = serializeExplorerFilters(nextFilters);

    if (location.search !== nextSearch) {
      routerNavigate(
        { pathname: location.pathname, search: nextSearch },
        { replace: true },
      );
    }
  };

  const selectedFromCatalogRef = useRef(false);
  const navigationType = useNavigationType();
  const isFirstSlugRef = useRef(true);
  const handledSlugRef = useRef<string | undefined>(undefined);

  // Runs after App's layout-phase scroll reset for the new path.
  useEffect(() => {
    if (!isFirstSlugRef.current && handledSlugRef.current === slug) return;
    handledSlugRef.current = slug;

    const isFirst = isFirstSlugRef.current;
    const fromCatalog = selectedFromCatalogRef.current;
    isFirstSlugRef.current = false;
    selectedFromCatalogRef.current = false;

    if (!slug) return;

    // Back, forward, and reload keep the reading position the app restores.
    if (isFirst ? isRestoringDocumentLoad() : navigationType === "POP") {
      return;
    }

    const singleColumn = window.matchMedia("(max-width: 920px)").matches;
    const panel = document.querySelector<HTMLElement>(".dossier-panel");
    if (singleColumn && panel) {
      const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches || isFirst ? "auto" : "smooth";
      // window.scrollTo, not scrollIntoView: Chromium moves the Tab starting point to an element
      // scrolled into view, so a direct load would skip the skip links.
      window.scrollTo({ behavior, top: panel.getBoundingClientRect().top + window.scrollY });
    }

    if (!isFirst && !fromCatalog) {
      document.getElementById("dossier-title")?.focus({ preventScroll: true });
    }
  }, [navigationType, slug]);

  // Without a slug, show the first style the filters keep, so the dossier never contradicts the catalog.
  const selectedStyleId = slug ?? filteredStyles[0]?.id ?? designStyles[0].id;
  const selectedStyle = useMemo(() => designStyles.find((style) => style.id === selectedStyleId), [selectedStyleId]);

  useDocumentTitle(slug ? selectedStyle?.name ?? "Not found" : "Styles");

  const handleSelectStyle = (id: string) => {
    const nextPath = getStyleRoute(id);
    if (location.pathname !== nextPath) {
      routerNavigate({ pathname: nextPath, search: location.search });
    }

    // Wide layouts start at the top (the App scroll reset); in the single-column
    // layout the dossier sits below the catalog, so it is brought into view after the commit.
    selectedFromCatalogRef.current = true;
  };

  const touchPointer = useTouchPointer(location.pathname === APP_ROUTES.explorer || Boolean(selectedStyle));

  if (slug && !selectedStyle) {
    return <NotFoundPage />;
  }

  return (
    <div className="research-shell" {...touchPointer.handlers}>
      {touchPointer.feedback}
      <AppHeader
        activeFilterCount={activeFilterCount}
        isSearchOpen={isSearchOpen}
        onOpenSearch={() => setIsSearchOpen(true)}
        query={filters.query}
      />
      <CommandPalette
        filterOptions={explorerFilterOptions}
        filteredStylesCount={filteredStyles.length}
        filters={filters}
        isOpen={isSearchOpen}
        onClearFilters={clearExplorerFilters}
        onClose={() => setIsSearchOpen(false)}
        onFilterChange={updateExplorerFilters}
      />

      <main className="workspace-grid" id="main">
        <StyleCatalog
          activeFilterCount={activeFilterCount}
          filteredStyles={filteredStyles}
          onClearFilters={clearExplorerFilters}
          onSelect={handleSelectStyle}
          selectedId={selectedStyleId}
        />
        <ResearchDossier key={selectedStyleId} style={selectedStyle ?? designStyles[0]} />
        <DecisionRail style={selectedStyle ?? designStyles[0]} />
      </main>
    </div>
  );
}
