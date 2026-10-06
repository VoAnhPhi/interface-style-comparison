import type { DesignStyle } from "../../../data/designStyles";
import { getResearchLayerAnchorId, type ResearchStyle } from "../../../domain/research";
import { Disclosure } from "../../research/Disclosure";
import { BreakableText, MethodologyLink } from "./dossierParts";

const CSS_COLOR = /^(#|rgb|hsl|oklch|color\()/i;

function getSwatches(style: DesignStyle) {
  return style.colorTokens?.length
    ? style.colorTokens.map(({ name, value }) => ({ name, value }))
    : style.tokenRecipe.colors.map((value) => ({ name: value, value }));
}

function TokenRows({ rows }: { rows: ReadonlyArray<readonly [label: string, value: string]> }) {
  return (
    <dl className="dossier-token-rows">
      {rows.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd><BreakableText value={value} /></dd>
        </div>
      ))}
    </dl>
  );
}

/** One demo translation of the research: its palette and key tokens, the full recipe one press away. */
export function DossierImplementation({ researchStyle, style }: { researchStyle: ResearchStyle; style: DesignStyle }) {
  const swatches = getSwatches(style);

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
      <TokenRows
        rows={[
          ["Radius", style.tokenRecipe.radius],
          ["Shadow", style.tokenRecipe.shadow],
          ["Typography", style.tokenRecipe.typography],
        ]}
      />
      <Disclosure
        className="dossier-row dossier-row-inline"
        memoryKey={`${researchStyle.id}:implementation:recipe`}
        summary={<span className="dossier-row-label">Full token recipe</span>}
      >
        <TokenRows
          rows={[
            ["Border", style.tokenRecipe.border],
            ["Spacing", style.tokenRecipe.spacing],
            ["Density", style.tokenRecipe.density],
            ["Motion", style.tokenRecipe.motion],
          ]}
        />
      </Disclosure>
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
