import { useId, type Ref, type RefObject } from "react";
import {
  CLAIM_TYPE_LABELS,
  CLASSIFICATION_LABELS,
  COMPARE_MAX_STYLES,
  COMPARE_MIN_STYLES,
  CONTEXT_FOCUS,
  CRITERION_LABELS,
  isComparisonContext,
  PRODUCT_CONTEXTS,
  type ComparisonContext,
  type ResearchStyle,
} from "../../domain/research";
import { FontAwesomeIcon } from "../icons/FontAwesomeIcon";
import { formatChipName } from "./compareLabels";

type CompareSetupProps = {
  styles: readonly ResearchStyle[];
  selectedSlugs: readonly string[];
  context: ComparisonContext;
  onToggleStyle: (slug: string) => void;
  onContextChange: (context: ComparisonContext) => void;
  toggleRefs: RefObject<Map<string, HTMLButtonElement>>;
  contextSelectRef: Ref<HTMLSelectElement>;
};

function getSelectionHint(remaining: number, isFull: boolean): string {
  if (isFull) return "The comparison is full.";
  if (remaining >= 2) return "Select two directions to compare.";
  if (remaining === 1) return "Select one more direction to compare.";
  return "Add a third direction or read the comparison below.";
}

function ContextBrief({ context }: { context: ComparisonContext }) {
  if (context === "general") {
    return (
      <div className="cmp-context-brief">
        <p>
          Compares characteristics only, with every core criterion weighted equally. Product-fit guidance needs a
          product context.
        </p>
      </div>
    );
  }

  const productContext = PRODUCT_CONTEXTS.find(({ id }) => id === context);
  const focus = CONTEXT_FOCUS[context];

  return (
    <div className="cmp-context-brief">
      {productContext ? <p>{productContext.purpose}</p> : null}
      <div className="cmp-context-focus">
        <span className="cmp-micro-label">Focus criteria</span>
        <ul className="cmp-chip-list">
          {focus.criteria.map((criterion) => (
            <li className="cmp-chip cmp-chip--focus" key={criterion}>
              <FontAwesomeIcon name="compass" size={12} />
              {CRITERION_LABELS[criterion]}
            </li>
          ))}
        </ul>
      </div>
      <p className="cmp-context-rationale">
        {focus.rationale} <span className="cmp-claim">{CLAIM_TYPE_LABELS[focus.claimType]}</span>
      </p>
    </div>
  );
}

export function CompareSetup({
  styles,
  selectedSlugs,
  context,
  onToggleStyle,
  onContextChange,
  toggleRefs,
  contextSelectRef,
}: CompareSetupProps) {
  const baseId = useId();
  const contextSelectId = `${baseId}-context`;
  const directionsLabelId = `${baseId}-directions`;
  const limitId = `${baseId}-limit`;
  const isFull = selectedSlugs.length >= COMPARE_MAX_STYLES;
  const remaining = COMPARE_MIN_STYLES - selectedSlugs.length;

  return (
    <section aria-labelledby={`${baseId}-title`} className="cmp-setup">
      <h2 className="cmp-visually-hidden" id={`${baseId}-title`}>Set up the comparison</h2>

      <div className="cmp-setup-context">
        <label className="cmp-field-label" htmlFor={contextSelectId}>
          <FontAwesomeIcon name="sliders" size={14} />
          Evaluating for
        </label>
        <div className="cmp-select">
          <select
            id={contextSelectId}
            onChange={(event) => {
              const next = event.target.value;
              onContextChange(isComparisonContext(next) ? next : "general");
            }}
            ref={contextSelectRef}
            value={context}
          >
            <option value="general">General (characteristics only)</option>
            {PRODUCT_CONTEXTS.map((productContext) => (
              <option key={productContext.id} value={productContext.id}>
                {productContext.name}
              </option>
            ))}
          </select>
          <FontAwesomeIcon className="cmp-select-icon" name="chevron-down" size={14} />
        </div>
        <ContextBrief context={context} />
      </div>

      <div aria-labelledby={directionsLabelId} className="cmp-setup-directions" role="group">
        <div className="cmp-directions-head">
          <span className="cmp-field-label" id={directionsLabelId}>
            <FontAwesomeIcon name="layer-group" size={14} />
            Directions
          </span>
          <p className="cmp-count" role="status">
            <strong>{selectedSlugs.length} of {COMPARE_MAX_STYLES} selected.</strong>{" "}
            <span>{getSelectionHint(remaining, isFull)}</span>
          </p>
        </div>
        {isFull ? (
          <p className="cmp-limit" id={limitId}>
            <FontAwesomeIcon name="circle-info" size={14} />
            Remove a style to compare another.
          </p>
        ) : null}
        <ul className="cmp-toggle-grid">
          {styles.map((style) => {
            const isSelected = selectedSlugs.includes(style.slug);
            const isUnavailable = isFull && !isSelected;

            return (
              <li key={style.slug}>
                <button
                  aria-describedby={isUnavailable ? limitId : undefined}
                  aria-disabled={isUnavailable || undefined}
                  aria-pressed={isSelected}
                  className="cmp-toggle"
                  onClick={() => {
                    if (!isUnavailable) onToggleStyle(style.slug);
                  }}
                  ref={(node) => {
                    if (!node) return undefined;
                    toggleRefs.current.set(style.slug, node);
                    return () => {
                      toggleRefs.current.delete(style.slug);
                    };
                  }}
                  type="button"
                >
                  <span aria-hidden="true" className="cmp-toggle-box">
                    {isSelected ? <FontAwesomeIcon name="check" size={12} /> : null}
                  </span>
                  <span className="cmp-toggle-text">
                    <span className="cmp-toggle-name">{formatChipName(style.name)}</span>
                    <span className="cmp-toggle-meta">
                      {style.classifications.map((classification) => CLASSIFICATION_LABELS[classification]).join(", ")}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
