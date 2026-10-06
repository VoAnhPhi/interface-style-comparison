import { Link } from "react-router";
import {
  CLASSIFICATION_LABELS,
  EVOLUTION_SECTION_IDS,
  STYLE_CLASSIFICATIONS,
  type ResearchStyle,
} from "../../domain/research";
import { getStyleRoute } from "../../routing/routes";
import { FontAwesomeIcon } from "../icons/FontAwesomeIcon";
import { Disclosure } from "../research/Disclosure";
import { CLASSIFICATION_GUIDE } from "./labels";
import { requestScrollTriggerRefresh } from "./motion";
import { StyleChips } from "./StyleChips";

/** Styles used to show that classifications combine instead of compete. */
const COMPOSITION_EXAMPLE = [
  { styleId: "enterprise-admin", role: "Interface direction" },
  { styleId: "material-fluent", role: "Interaction language" },
  { styleId: "minimal-clean", role: "Visual treatment" },
] as const;

export function TaxonomyGuide({
  styles,
  stylesById,
}: {
  styles: readonly ResearchStyle[];
  stylesById: ReadonlyMap<string, ResearchStyle>;
}) {
  const composition = COMPOSITION_EXAMPLE
    .map((part) => ({ ...part, style: stylesById.get(part.styleId) }))
    .filter((part): part is typeof part & { style: ResearchStyle } => part.style !== undefined);

  return (
    <section
      aria-labelledby="evo-taxonomy-title"
      className="evo-section evo-anchor-target"
      data-in-page-target=""
      id={EVOLUTION_SECTION_IDS.taxonomy}
      tabIndex={-1}
    >
      <header className="evo-section-header" data-evo-reveal="">
        <p className="evo-section-index">04 · What kind of thing</p>
        <h2 id="evo-taxonomy-title">Taxonomy guide</h2>
        <p>
          {STYLE_CLASSIFICATIONS.length} classifications say what kind of thing a style is, so
          directions combine instead of competing.
        </p>
      </header>
      <ul className="evo-taxonomy-grid">
        {STYLE_CLASSIFICATIONS.map((classification) => {
          const guide = CLASSIFICATION_GUIDE[classification];
          const members = styles
            .filter(({ classifications }) => classifications.includes(classification))
            .map(({ id }) => id);

          return (
            <li className="evo-taxonomy-card" data-evo-reveal="" key={classification}>
              <h3>
                <span className="evo-taxonomy-icon" aria-hidden="true">
                  <FontAwesomeIcon name={guide.icon} size={16} />
                </span>
                {CLASSIFICATION_LABELS[classification]}
                {/* The chip list below is named "In this catalog" and announces its own length. */}
                <span aria-hidden="true" className="evo-legend-count">{members.length}</span>
              </h3>
              <p className="evo-taxonomy-meaning">{guide.meaning}</p>
              <div className="evo-taxonomy-members">
                <StyleChips
                  emptyText="No catalog style is classified here yet; patterns are layered on top of styles."
                  label="In this catalog"
                  styleIds={members}
                  stylesById={stylesById}
                />
              </div>
              <Disclosure
                className="evo-disclosure evo-taxonomy-examples"
                memoryKey={`evolution:taxonomy-${classification}`}
                onToggle={requestScrollTriggerRefresh}
                summary="Vocabulary examples"
              >
                <p>{guide.examples}</p>
              </Disclosure>
            </li>
          );
        })}
      </ul>
      {composition.length === COMPOSITION_EXAMPLE.length ? (
        <aside className="evo-composition" data-evo-reveal="">
          <div className="evo-composition-copy">
            <h3>Classifications combine</h3>
            <Disclosure
              className="evo-disclosure"
              memoryKey="evolution:taxonomy-composition"
              onToggle={requestScrollTriggerRefresh}
              summary="How one product combines them"
            >
              <p>
                Glassmorphism is not the same kind of concept as an enterprise dashboard, and a
                style may hold more than one classification when the research supports it.
              </p>
              <p>
                A real product may combine several categories. An enterprise dashboard can take
                its structure from an interface direction, its interaction rules from a design
                language, and its surface from a minimal treatment. Enterprise and Material are
                not mutually exclusive choices.
              </p>
            </Disclosure>
          </div>
          <ol className="evo-composition-stack">
            {composition.map(({ role, style }, index) => (
              <li key={style.id}>
                <span className="evo-composition-part">
                  <span className="evo-composition-role">{role}</span>
                  <Link className="evo-chip" to={getStyleRoute(style.slug)}>{style.name}</Link>
                </span>
                {index < composition.length - 1 ? (
                  <span className="evo-composition-plus" aria-hidden="true">+</span>
                ) : null}
              </li>
            ))}
          </ol>
        </aside>
      ) : null}
    </section>
  );
}
