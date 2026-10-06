import { getGalleryStyles } from "../research/galleryStyles";
import { StyleCard } from "../research/StyleCard";
import {
  CLASSIFICATION_LABELS,
  normalizedResearchStyles,
  type ExplorerClassification,
} from "../../domain/research";

/** Image, editorial label, and crop per style: the same cards the landing strip shows. */
const galleryStylesById = new Map(getGalleryStyles(normalizedResearchStyles).map((style) => [style.id, style]));

function pluralize(count: number, singular: string, plural: string) {
  return `${count} ${count === 1 ? singular : plural}`;
}

/** "All 13 styles" or "4 of 13 styles shown", announced as the filters change. */
export function CatalogCount({ className, shown, total }: { className?: string; shown: number; total: number }) {
  return (
    <p aria-live="polite" className={className}>
      {shown === total
        ? `All ${pluralize(total, "style", "styles")}`
        : `${shown} of ${pluralize(total, "style", "styles")} shown`}
    </p>
  );
}

/** Recovery for filters that keep no style. */
export function CatalogEmpty({ activeFilterCount, onClearFilters }: {
  activeFilterCount: number;
  onClearFilters: () => void;
}) {
  return (
    <div className="catalog-empty" role="status" aria-live="polite">
      <strong>No matching UI direction found.</strong>
      <p>Try a broader keyword or classification.</p>
      {activeFilterCount > 0 && (
        <button className="catalog-empty-action" onClick={onClearFilters} type="button">
          Clear all filters
        </button>
      )}
    </div>
  );
}

type StyleGalleryProps = {
  activeFilterCount: number;
  classification: ExplorerClassification;
  classifications: readonly ExplorerClassification[];
  onClassificationChange: (classification: ExplorerClassification) => void;
  onClearFilters: () => void;
  /** The current Explorer query, carried into every dossier link so Back returns to the same filters. */
  search: string;
  styleIds: readonly string[];
  totalCount: number;
};

/**
 * The Explorer without a slug: every style the filters keep as one image card
 * linking to its dossier. Classification is the one filter shown inline; the
 * search and the secondary filters stay in the command palette.
 */
export function StyleGallery({
  activeFilterCount,
  classification,
  classifications,
  onClassificationChange,
  onClearFilters,
  search,
  styleIds,
  totalCount,
}: StyleGalleryProps) {
  const cards = styleIds.flatMap((id) => {
    const style = galleryStylesById.get(id);
    return style ? [style] : [];
  });

  return (
    <section aria-labelledby="style-gallery-title" className="style-gallery">
      <div className="style-gallery-head">
        <h1 id="style-gallery-title">Styles</h1>
        <CatalogCount className="style-gallery-count" shown={styleIds.length} total={totalCount} />
      </div>

      <div className="style-gallery-controls">
        <div aria-label="Classification" className="style-gallery-filter" role="group">
          {classifications.map((option) => {
            const isActive = classification === option;

            return (
              <button
                aria-pressed={isActive}
                className={isActive ? "is-active" : undefined}
                key={option}
                onClick={() => onClassificationChange(option)}
                type="button"
              >
                {option === "all" ? "All" : CLASSIFICATION_LABELS[option]}
              </button>
            );
          })}
        </div>
        {activeFilterCount > 0 && styleIds.length > 0 && (
          <button className="style-gallery-clear" onClick={onClearFilters} type="button">
            Clear filters
          </button>
        )}
      </div>

      {cards.length > 0 ? (
        <ul className="style-gallery-grid" role="list">
          {cards.map((style, index) => (
            <li key={style.id}>
              <StyleCard
                href={{ pathname: style.href, search }}
                image={style.image}
                label={style.label}
                loading={index < 4 ? "eager" : "lazy"}
                name={style.name}
                objectPosition={style.objectPosition}
              />
            </li>
          ))}
        </ul>
      ) : (
        <CatalogEmpty activeFilterCount={activeFilterCount} onClearFilters={onClearFilters} />
      )}
    </section>
  );
}
