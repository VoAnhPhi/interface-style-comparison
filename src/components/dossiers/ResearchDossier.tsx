import { useState, type ReactNode } from "react";
import { Link } from "react-router";
import type { DesignStyle } from "../../data/designStyles";
import {
  evolutionDataset,
  getMovementsForStyle,
  normalizedResearchStyles,
  serializeCompareQuery,
  type ResearchStyle,
} from "../../domain/research";
import { getCompareRoute, getEvolutionRoute } from "../../routing/routes";
import { ExpandAllButton } from "../research/Disclosure";
import { ClaymorphismDossier } from "./styles/ClaymorphismDossier";
import { DefaultDossier } from "./styles/DefaultDossier";
import { DarkFuturisticDossier } from "./styles/DarkFuturisticDossier";
import { EditorialPortfolioDossier } from "./styles/EditorialPortfolioDossier";
import { EnterpriseAdminDossier } from "./styles/EnterpriseAdminDossier";
import { FlatDesignDossier } from "./styles/FlatDesignDossier";
import { GlassmorphismDossier } from "./styles/GlassmorphismDossier";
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
};

/** Sections whose rows one button opens and closes together. */
const EXPANDABLE_SECTIONS: ReadonlySet<ResearchSectionKey> = new Set(["evaluation", "product-fit", "sources"]);

function getRowGroupId(styleId: string, key: ResearchSectionKey) {
  return `${getResearchSectionId(styleId, key)}-rows`;
}

function renderSectionContent(key: ResearchSectionKey, researchStyle: ResearchStyle, style: DesignStyle): ReactNode {
  const groupId = getRowGroupId(style.id, key);

  switch (key) {
    case "overview":
      return <DossierOverview researchStyle={researchStyle} />;
    case "visual-dna":
      return <DossierVisualDNA researchStyle={researchStyle} />;
    case "implementation":
      return <DossierImplementation researchStyle={researchStyle} style={style} />;
    case "patterns":
      return <DossierPatterns style={style} />;
    case "same-context":
      return <DossierSpecimens researchStyle={researchStyle} />;
    case "evaluation":
      return <DossierEvaluation groupId={groupId} researchStyle={researchStyle} />;
    case "product-fit":
      return <DossierProductFit groupId={groupId} researchStyle={researchStyle} />;
    case "related":
      return <DossierRelated researchStyle={researchStyle} />;
    case "sources":
      return <DossierSources groupId={groupId} researchStyle={researchStyle} />;
  }
}

/** The nine research sections, each summary first: badges, meters, and chips, with the full record one press away. */
function ResearchRecord({ researchStyle, style }: { researchStyle: ResearchStyle; style: DesignStyle }) {
  return (
    <div className="normalized-dossier" aria-label="Normalized research dossier">
      <h2 className="dossier-record-title">Research record</h2>

      {RESEARCH_SECTIONS.map(({ count, key, title }, index) => {
        const id = getResearchSectionId(style.id, key);

        return (
          <section className="normalized-section" id={id} aria-labelledby={`${id}-title`} key={key}>
            <div className="normalized-section-heading">
              <div>
                <span className="normalized-section-index">{String(index + 1).padStart(2, "0")}</span>
                <h3 id={`${id}-title`}>{title}</h3>
              </div>
              <div className="dossier-section-tools">
                {count ? <span className="dossier-count">{count(researchStyle, style)}</span> : null}
                {EXPANDABLE_SECTIONS.has(key) ? <ExpandAllButton groupId={getRowGroupId(style.id, key)} /> : null}
              </div>
            </div>
            {renderSectionContent(key, researchStyle, style)}
          </section>
        );
      })}
    </div>
  );
}

export function ResearchDossier({ style }: { style: DesignStyle }) {
  const researchStyle = normalizedResearchStyles.find(({ id }) => id === style.id);
  const [historicalMovement] = getMovementsForStyle(evolutionDataset, style.id);
  const [sectionLinks] = useState(() => getSectionLinks(style.id, Boolean(researchStyle)));
  const renderTab = (className?: string) => <DossierReference className={className} style={style} />;
  const Renderer = styleRendererMap[style.id] ?? DefaultDossier;

  return (
    <section className={`dossier-panel dossier-style-${style.id}`} aria-labelledby="dossier-title">
      <div className="dossier-header">
        <div>
          <p>Research dossier</p>
          <h1 id="dossier-title" tabIndex={-1}>{style.name}</h1>
        </div>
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
          </div>
        </div>
      </div>

      <AtAGlance researchStyle={researchStyle} style={style} />

      <DossierSectionNav links={sectionLinks} />

      {/* The live scene leads: readers who come to learn a style see it before the record about it. */}
      <div className="dossier-reference-intro" id={getReferenceSectionId(style.id, "reference")}>
        <h2>Visual reference</h2>
        <p>A local scene that demonstrates {style.name}; not a definition.</p>
      </div>

      <Renderer renderTab={renderTab} style={style} />

      {researchStyle ? <ResearchRecord researchStyle={researchStyle} style={style} /> : null}
    </section>
  );
}
