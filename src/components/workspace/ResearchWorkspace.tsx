import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
} from "react";
import { Link, useLocation, useNavigate, useNavigationType, useParams } from "react-router";
import { designStyles, type DesignStyle } from "../../data/designStyles";
import { ResearchDossier } from "../dossiers/ResearchDossier";
import { getDossierDetailIds } from "../dossiers/detail/dossierDetail";
import { markDetailRemoved } from "../dossiers/detail/useDetailParam";
import { FontAwesomeIcon, type FontAwesomeIconName } from "../icons/FontAwesomeIcon";
import { NotFoundPage } from "../NotFoundPage";
import { SiteHeader } from "../SiteHeader";
import { StylePreview } from "../StylePreview";
import { useDossierFragment } from "./useDossierFragment";
import { CatalogCount, CatalogEmpty, StyleGallery } from "./StyleGallery";
import {
  CLASSIFICATION_LABELS,
  DEFAULT_EXPLORER_FILTERS,
  DIMENSION_LEVEL_LABELS,
  ERA_LABELS,
  MATURITY_LABELS,
  filterResearchStyles,
  getAvailableClassifications,
  getAvailableExplorerFilters,
  normalizedResearchStyles,
  parseExplorerFilters,
  formatDetailParam,
  parseDetailParam,
  serializeExplorerFilters,
  withoutDetailParam,
  DETAIL_PARAM,
  type ExplorerFilterOptions,
  type ExplorerFilterState,
  type ExplorerClassification,
} from "../../domain/research";
import {
  APP_ROUTES,
  getStyleRoute,
} from "../../routing/routes";
import { isRestoringDocumentLoad } from "../../routing/scrollRestoration";
import { useDocumentTitle } from "../../routing/useDocumentTitle";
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

const CONTENT_SKIP_LINK = { targetId: "main", label: "Skip to content" };
// "Skip to dossier" exists only where a dossier does; on the gallery it would move nowhere.
const GALLERY_SKIP_LINKS = [CONTENT_SKIP_LINK];
const DOSSIER_SKIP_LINKS = [CONTENT_SKIP_LINK, { targetId: "dossier-title", label: "Skip to dossier" }];

function SearchTrigger({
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
              <h2 id="primary-category-title">Classification</h2>
            </div>
            <div className="command-category-grid">
              {availableClassifications.map((classification) => {
                const detail = classificationDetails[classification];
                const isActive = filters.classification === classification;

                return (
                  <button
                    aria-description={detail.description}
                    aria-pressed={isActive}
                    className={`command-category ${isActive ? "is-active" : ""}`}
                    key={classification}
                    onClick={() => onFilterChange({ classification })}
                    title={detail.description}
                    type="button"
                  >
                    <span className={`command-icon command-icon-${detail.tone}`}>
                      <FontAwesomeIcon name={detail.icon} size={17} />
                    </span>
                    <span className="command-category-copy">
                      <strong>{CLASSIFICATION_LABELS[classification]}</strong>
                    </span>
                    {isActive && <FontAwesomeIcon className="command-selected-icon" name="circle-check" size={15} />}
                  </button>
                );
              })}
            </div>
          </section>

          <section className="command-section command-tags-section" aria-labelledby="popular-tags-title">
            <div className="command-section-heading">
              <h2 id="popular-tags-title">Tags</h2>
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
              <h2 id="secondary-filters-title">Secondary filters</h2>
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

/** A plain left click, the only kind that keeps the current tab and so the current focus. */
function isPlainLeftClick(event: ReactMouseEvent) {
  return event.button === 0 && !event.metaKey && !event.altKey && !event.ctrlKey && !event.shiftKey;
}

/**
 * The dossier's way to the other styles, in its header: the way back to the
 * gallery, and every style the Explorer filters keep, one press away. It
 * replaces the old style-list rail, so the dossier gets the full width.
 */
function StyleSwitcher({
  activeFilterCount,
  filteredStyles,
  onClearFilters,
  onSelect,
  search,
  selectedId,
}: {
  activeFilterCount: number;
  filteredStyles: DesignStyle[];
  onClearFilters: () => void;
  onSelect: (id: string) => void;
  search: string;
  selectedId: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const listId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);

  return (
    <nav
      aria-label="Style catalog"
      className="style-switcher"
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !isOpen) return;
        event.stopPropagation();
        setIsOpen(false);
        buttonRef.current?.focus();
      }}
    >
      <div className="style-switcher-bar">
        <Link className="style-switcher-back" to={{ pathname: APP_ROUTES.explorer, search }}>
          <FontAwesomeIcon name="arrow-left" size={13} />
          View all
        </Link>
        <button
          aria-controls={listId}
          aria-expanded={isOpen}
          className="style-switcher-toggle"
          onClick={() => setIsOpen((open) => !open)}
          ref={buttonRef}
          type="button"
        >
          Switch style
          <FontAwesomeIcon className="style-switcher-chevron" name="chevron-down" size={12} />
        </button>
      </div>
      <div
        className="style-switcher-panel"
        hidden={!isOpen}
        id={listId}
      >
        <CatalogCount shown={filteredStyles.length} total={designStyles.length} />
        {filteredStyles.length > 0 ? (
          <ul className="style-list" role="list">
            {filteredStyles.map((style) => {
              const isCurrent = selectedId === style.id;

              return (
                <li key={style.id}>
                  <Link
                    aria-current={isCurrent ? "page" : undefined}
                    className={`style-row ${isCurrent ? "is-active" : ""}`}
                    onClick={(event) => {
                      if (isPlainLeftClick(event)) onSelect(style.id);
                    }}
                    to={{ pathname: getStyleRoute(style.id), search }}
                  >
                    <StylePreview style={style} />
                    <span className="style-row-copy">
                      <strong>{style.name}</strong>
                      <small>{style.feeling.slice(0, 2).join(" / ")}</small>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : (
          <CatalogEmpty activeFilterCount={activeFilterCount} onClearFilters={onClearFilters} />
        )}
      </div>
    </nav>
  );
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
  const researchStyle = useMemo(() => normalizedResearchStyles.find(({ id }) => id === slug), [slug]);
  const detailIds = useMemo(() => getDossierDetailIds(researchStyle), [researchStyle]);
  const detailValue = new URLSearchParams(location.search).get(DETAIL_PARAM);

  /** The open detail as the canonical search keeps it: only a value this dossier really has. */
  const getKeptDetail = () => {
    const detail = parseDetailParam(detailValue, detailIds);
    return detail && detail !== "invalid" ? formatDetailParam(detail) : undefined;
  };

  useEffect(() => {
    if (isUnknownSlug) return;

    const detail = parseDetailParam(detailValue, detailIds);
    const canonicalSearch = serializeExplorerFilters(
      filters,
      detail && detail !== "invalid" ? formatDetailParam(detail) : undefined,
    );

    if (location.search !== canonicalSearch) {
      // The fragment and the history state (the panel's own marker) survive the rewrite;
      // a removed detail leaves a marker the dossier reads to say so.
      routerNavigate(
        { pathname: location.pathname, search: canonicalSearch, hash: location.hash },
        { replace: true, state: detail === "invalid" ? markDetailRemoved(location.state) : location.state },
      );
    }
  }, [detailIds, detailValue, filters, isUnknownSlug, location.hash, location.pathname, location.search, location.state, routerNavigate]);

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
    const nextSearch = serializeExplorerFilters(nextFilters, getKeptDetail());

    if (location.search !== nextSearch) {
      routerNavigate(
        { pathname: location.pathname, search: nextSearch, hash: location.hash },
        { replace: true, state: location.state },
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

    if (!isFirst && !fromCatalog) {
      document.getElementById("dossier-title")?.focus({ preventScroll: true });
    }
  }, [navigationType, slug]);

  const selectedStyle = useMemo(() => designStyles.find((style) => style.id === slug), [slug]);

  useDossierFragment(selectedStyle?.id);

  useDocumentTitle(slug ? selectedStyle?.name ?? "Not found" : "Styles");

  const handleSelectStyle = (id: string) => {
    // A click on the current row is a same-URL navigation that never reaches the slug effect,
    // so marking it would leave the next, unrelated navigation without its focus move.
    if (id === slug) return;

    // Every layout starts at the top (the App scroll reset): the single-column catalog is
    // only its title row, so the dossier sits right under the header. Focus stays on the
    // catalog link the reader just used.
    selectedFromCatalogRef.current = true;
  };

  if (slug && !selectedStyle) {
    return <NotFoundPage />;
  }

  return (
    <div className="research-shell">
      <SiteHeader
        actions={(
          <SearchTrigger
            activeFilterCount={activeFilterCount}
            isSearchOpen={isSearchOpen}
            onOpenSearch={() => setIsSearchOpen(true)}
            query={filters.query}
          />
        )}
        className="app-header"
        navClassName="app-header-nav"
        skipLinks={selectedStyle ? DOSSIER_SKIP_LINKS : GALLERY_SKIP_LINKS}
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

      {selectedStyle ? (
        <main className="workspace-grid" id="main">
          <ResearchDossier
            detailIds={detailIds}
            key={selectedStyle.id}
            style={selectedStyle}
            switcher={(
              <StyleSwitcher
                activeFilterCount={activeFilterCount}
                filteredStyles={filteredStyles}
                onClearFilters={clearExplorerFilters}
                onSelect={handleSelectStyle}
                search={withoutDetailParam(location.search)}
                selectedId={selectedStyle.id}
              />
            )}
          />
        </main>
      ) : (
        <main className="style-gallery-page" id="main">
          <StyleGallery
            activeFilterCount={activeFilterCount}
            classification={filters.classification}
            classifications={classificationFilters}
            onClassificationChange={(classification) => updateExplorerFilters({ classification })}
            onClearFilters={clearExplorerFilters}
            search={withoutDetailParam(location.search)}
            styleIds={filteredStyles.map(({ id }) => id)}
            totalCount={designStyles.length}
          />
        </main>
      )}
    </div>
  );
}
