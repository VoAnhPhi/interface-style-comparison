import { Link } from "react-router";
import {
  serializeCompareQuery,
  type ComparisonContext,
  type ResearchStyle,
} from "../../domain/research";
import { getCompareRoute } from "../../routing/routes";
import { FontAwesomeIcon } from "../icons/FontAwesomeIcon";
import { formatStyleName } from "./compareLabels";

type SuggestedPair = {
  styles: readonly [string, string];
  note: string;
};

/** Starting points that contrast a meaningful decision, not a ranking. */
const SUGGESTED_PAIRS: readonly SuggestedPair[] = [
  {
    styles: ["modern-saas", "minimal-clean"],
    note: "Shared product foundations with different polish and brand expression.",
  },
  {
    styles: ["glassmorphism", "neumorphism"],
    note: "Two soft-depth aesthetics with different contrast and surface risks.",
  },
  {
    styles: ["flat-design", "skeuomorphism"],
    note: "The shift from material metaphors to flat, explicit surfaces.",
  },
  {
    styles: ["enterprise-admin", "material-fluent"],
    note: "Operational density beside a documented design-language system.",
  },
];

type CompareEmptyStateProps = {
  context: ComparisonContext;
  selectedStyles: readonly ResearchStyle[];
  stylesBySlug: ReadonlyMap<string, ResearchStyle>;
  onSuggestionFollow: () => void;
};

export function CompareEmptyState({
  context,
  selectedStyles,
  stylesBySlug,
  onSuggestionFollow,
}: CompareEmptyStateProps) {
  const pairs = SUGGESTED_PAIRS.flatMap((pair) => {
    const first = stylesBySlug.get(pair.styles[0]);
    const second = stylesBySlug.get(pair.styles[1]);
    return first && second ? [{ ...pair, first, second }] : [];
  });
  const selected = selectedStyles[0];

  return (
    <section aria-labelledby="cmp-empty-title" className="cmp-empty">
      <div className="cmp-empty-intro">
        <span aria-hidden="true" className="cmp-empty-icon">
          <FontAwesomeIcon name="scale-balanced" size={22} />
        </span>
        <div>
          <h2 id="cmp-empty-title">Select at least two directions to compare.</h2>
          <p>
            {selected
              ? `${selected.name} is selected. Choose one or two more directions above, or start from a suggested pair.`
              : "Choose two or three directions above, or start from a suggested pair. The comparison explains trade-offs for the selected context; it never names a universal winner."}
          </p>
        </div>
      </div>
      <h3 className="cmp-micro-label">Suggested pairs</h3>
      <ul className="cmp-suggestions">
        {pairs.map(({ styles, note, first, second }) => (
          <li key={styles.join("+")}>
            <Link
              className="cmp-suggestion"
              onClick={onSuggestionFollow}
              to={getCompareRoute(serializeCompareQuery({ styles, context }))}
            >
              <span className="cmp-suggestion-names">
                <span>{formatStyleName(first.name)}</span>
                <span>
                  <span aria-hidden="true" className="cmp-suggestion-plus">+</span>
                  <span className="cmp-visually-hidden">and </span>
                  {formatStyleName(second.name)}
                </span>
              </span>
              <span className="cmp-suggestion-note">{note}</span>
              <FontAwesomeIcon className="cmp-suggestion-arrow" name="arrow-right" size={14} />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
