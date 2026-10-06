import type { DesignStyle } from "../../../data/designStyles";
import { getResearchLayerAnchorId, type ResearchStyle } from "../../../domain/research";
import { getReferenceSectionId } from "../dossierSections";
import { scrollToDossierSection } from "../dossierSectionScroll";
import { MethodologyLink } from "./dossierParts";

const CSS_COLOR = /^(#|rgb|hsl|oklch|color\()/i;

function getSwatches(style: DesignStyle) {
  return style.colorTokens?.length
    ? style.colorTokens.map(({ name, value }) => ({ name, value }))
    : style.tokenRecipe.colors.map((value) => ({ name: value, value }));
}

/**
 * One demo translation of the research: its palette here, and a link to the
 * Tokens section, the one place that lists every rule of the recipe.
 */
export function DossierImplementation({ researchStyle, style }: { researchStyle: ResearchStyle; style: DesignStyle }) {
  const swatches = getSwatches(style);
  const tokensId = getReferenceSectionId(style.id, "tokens");

  return (
    <div className="dossier-implementation">
      <p className="dossier-section-lede">
        One{" "}
        <MethodologyLink anchorId={getResearchLayerAnchorId("demo-implementation")}>demo implementation</MethodologyLink>
        , not a definition of the style.
      </p>
      <ul className="dossier-swatches" aria-label={`${researchStyle.name} palette`}>
        {swatches.map(({ name, value }) => (
          <li key={`${name}-${value}`}>
            {CSS_COLOR.test(value) ? (
              <span aria-hidden="true" className="dossier-swatch" style={{ background: value }} />
            ) : null}
            <code>{value}</code>
          </li>
        ))}
      </ul>
      <p className="dossier-row-links">
        <a
          className="normalized-method-link"
          href={`#${tokensId}`}
          onClick={(event) => {
            if (scrollToDossierSection(tokensId)) event.preventDefault();
          }}
        >
          Full token recipe
        </a>
      </p>
    </div>
  );
}

/** The reusable UI signals the style shows up in. */
export function DossierPatterns({ style }: { style: DesignStyle }) {
  return (
    <ul className="dossier-chips" aria-label="Pattern signals">
      {style.commonPatterns.map((pattern) => (
        <li className="dossier-chip" key={pattern}>{pattern}</li>
      ))}
    </ul>
  );
}
