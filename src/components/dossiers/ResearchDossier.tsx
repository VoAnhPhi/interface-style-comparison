import { useState, type ReactNode } from "react";
import { Link } from "react-router";
import { AskAboutLink } from "../ask/AskAboutLink";
import type { DesignStyle } from "../../data/designStyles";
import {
  evolutionDataset,
  getMovementsForStyle,
  normalizedResearchStyles,
  serializeCompareQuery,
  type DetailIds,
  type ResearchStyle,
} from "../../domain/research";
import { getCompareRoute, getEvolutionRoute } from "../../routing/routes";
import { AppleHigDossier } from "./styles/AppleHigDossier";
import { ClaymorphismDossier } from "./styles/ClaymorphismDossier";
import { DefaultDossier } from "./styles/DefaultDossier";
import { DarkFuturisticDossier } from "./styles/DarkFuturisticDossier";
import { EditorialPortfolioDossier } from "./styles/EditorialPortfolioDossier";
import { EnterpriseAdminDossier } from "./styles/EnterpriseAdminDossier";
import { FlatDesignDossier } from "./styles/FlatDesignDossier";
import { GlassmorphismDossier } from "./styles/GlassmorphismDossier";
import { IbmCarbonDossier } from "./styles/IbmCarbonDossier";
import { MaterialFluentDossier } from "./styles/MaterialFluentDossier";
import { MinimalCleanDossier } from "./styles/MinimalCleanDossier";
import { ModernSaaSDossier } from "./styles/ModernSaaSDossier";
import { NeoBrutalismDossier } from "./styles/NeoBrutalismDossier";
import { NeumorphismDossier } from "./styles/NeumorphismDossier";
import { SkeuomorphismDossier } from "./styles/SkeuomorphismDossier";
import { Web20GlossDossier } from "./styles/Web20GlossDossier";
import { DossierSectionNav } from "./DossierSectionNav";
import {
  getReferenceSectionId,
  getResearchSectionId,
  getSectionLinks,
  RESEARCH_SECTIONS,
  type ResearchSectionKey,
} from "./dossierSections";
import { AtAGlance } from "./sections/AtAGlance";
import { DossierEvaluation } from "./sections/DossierEvaluation";
import { DossierImplementation, DossierPatterns } from "./sections/DossierImplementation";
import { DossierOverview } from "./sections/DossierOverview";
import { DossierProductFit } from "./sections/DossierProductFit";
import { DossierReference } from "./sections/DossierReference";
import { DossierRelated } from "./sections/DossierRelated";
import { DossierSources } from "./sections/DossierSources";
import { DossierSpecimens } from "./sections/DossierSpecimens";
import { DossierVisualDNA } from "./sections/DossierVisualDNA";
import type { DossierRenderer } from "./types";
import { DetailNotice } from "../research/detail/DetailNotice";
import { DetailPanel } from "../research/detail/DetailPanel";
import { getDossierDetailView } from "./detail/dossierDetail";
import { useDetailParam, type DetailControls } from "../research/detail/useDetailParam";
import "../../styles/dossier.css";

const styleRendererMap: Partial<Record<string, DossierRenderer>> = {
  "modern-saas": ModernSaaSDossier,
  "minimal-clean": MinimalCleanDossier,
  "enterprise-admin": EnterpriseAdminDossier,
  "editorial-portfolio": EditorialPortfolioDossier,
  glassmorphism: GlassmorphismDossier,
  "neo-brutalism": NeoBrutalismDossier,
  "material-fluent": MaterialFluentDossier,
  neumorphism: NeumorphismDossier,
  "flat-design": FlatDesignDossier,
  skeuomorphism: SkeuomorphismDossier,
  claymorphism: ClaymorphismDossier,
  "dark-futuristic": DarkFuturisticDossier,
  "web20-gloss": Web20GlossDossier,
  "ibm-carbon": IbmCarbonDossier,
  "apple-hig": AppleHigDossier,
};

function renderSectionContent(
  key: ResearchSectionKey,
  researchStyle: ResearchStyle,
  style: DesignStyle,
  controls: DetailControls,
): ReactNode {
  switch (key) {
    case "overview":
      return <DossierOverview researchStyle={researchStyle} />;
    case "visual-dna":
      return <DossierVisualDNA controls={controls} researchStyle={researchStyle} />;
    case "implementation":
      return <DossierImplementation researchStyle={researchStyle} style={style} />;
    case "patterns":
      return <DossierPatterns style={style} />;
    case "same-context":
      return <DossierSpecimens researchStyle={researchStyle} />;
    case "evaluation":
      return <DossierEvaluation controls={controls} researchStyle={researchStyle} />;
    case "product-fit":
      return <DossierProductFit controls={controls} researchStyle={researchStyle} />;
    case "related":
      return <DossierRelated controls={controls} researchStyle={researchStyle} />;
    case "sources":
      return <DossierSources controls={controls} researchStyle={researchStyle} />;
  }
}

/**
 * The nine research sections in one reading column: levels on strips, flagged
 * risks on the page, and every reason, condition, and source one press away in
 * the detail panel. Specimens are a figure and take the figure width.
 */
function ResearchRecord({ controls, researchStyle, style }: { controls: DetailControls; researchStyle: ResearchStyle; style: DesignStyle }) {
  return (
    <div className="normalized-dossier" aria-label="Normalized research dossier">
      <h2 className="dossier-record-title">Research record</h2>

      {RESEARCH_SECTIONS.map(({ count, key, title }, index) => {
        const id = getResearchSectionId(style.id, key);

        return (
          <section
            aria-labelledby={`${id}-title`}
            className={`normalized-section normalized-section-${key}`}
            id={id}
            key={key}
          >
            <div className="normalized-section-heading">
              <span className="normalized-section-index">{String(index + 1).padStart(2, "0")}</span>
              <h3 id={`${id}-title`}>{title}</h3>
              {count ? <span className="dossier-count">{count(researchStyle, style)}</span> : null}
            </div>
            {renderSectionContent(key, researchStyle, style, controls)}
          </section>
        );
      })}
    </div>
  );
}

export function ResearchDossier({
  detailIds,
  style,
  switcher,
}: {
  detailIds: DetailIds;
  style: DesignStyle;
  /** The way to the other styles, shown above the title. */
  switcher: ReactNode;
}) {
  const researchStyle = normalizedResearchStyles.find(({ id }) => id === style.id);
  const [historicalMovement] = getMovementsForStyle(evolutionDataset, style.id);
  const [sectionLinks] = useState(() => getSectionLinks(style.id, Boolean(researchStyle)));
  const renderTab = (className?: string) => <DossierReference className={className} style={style} />;
  const Renderer = styleRendererMap[style.id] ?? DefaultDossier;
  const controls = useDetailParam(detailIds);
  const view = getDossierDetailView(researchStyle, controls.current, controls);

  return (
    <section className="dossier-panel" aria-labelledby="dossier-title">
      {switcher}
      {controls.wasRemoved ? <DetailNotice onDismiss={controls.dismissRemoved} place="dossier" /> : null}

      <div className="dossier-header">
        <h1 id="dossier-title" tabIndex={-1}>{style.name}</h1>
        <div className="dossier-header-side">
          <div className="style-tags">
            {style.tags.slice(0, 3).map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </div>
          <div className="dossier-header-actions">
            <Link
              className="dossier-action is-primary"
              to={getCompareRoute(serializeCompareQuery({ styles: [style.id], context: "general" }))}
            >
              Start a comparison
            </Link>
            <Link className="dossier-action" to={getEvolutionRoute(historicalMovement?.id)}>
              {historicalMovement ? "Historical context" : "Visual history"}
            </Link>
            {import.meta.env.DEV ? (
              <AskAboutLink question={`Where does ${style.name} work well, where does it struggle, and why?`}>
                {`Ask AI about ${style.name}`}
              </AskAboutLink>
            ) : null}
          </div>
        </div>
      </div>

      <AtAGlance researchStyle={researchStyle} style={style} />

      <DossierSectionNav links={sectionLinks} />

      {/* The live scene leads: readers who come to learn a style see it before the record about it.
          The stage carries the style's own tokens and is the container the renderers measure. */}
      <div className={`dossier-stage dossier-style-${style.id}`}>
        <div className="dossier-reference-intro" id={getReferenceSectionId(style.id, "reference")}>
          <h2>Visual reference</h2>
          <p>A local scene that demonstrates {style.name}; not a definition.</p>
        </div>

        <Renderer renderTab={renderTab} style={style} />
      </div>

      {researchStyle ? <ResearchRecord controls={controls} researchStyle={researchStyle} style={style} /> : null}

      <DetailPanel controls={controls} view={view} />
    </section>
  );
}
