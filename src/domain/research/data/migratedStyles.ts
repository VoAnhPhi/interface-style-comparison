import { minimalCleanResearchStyle } from "./styles/minimal-clean";
import { enterpriseAdminResearchStyle } from "./styles/enterprise-admin";
import { editorialPortfolioResearchStyle } from "./styles/editorial-portfolio";
import { glassmorphismResearchStyle } from "./styles/glassmorphism";
import { neoBrutalismResearchStyle } from "./styles/neo-brutalism";
import { materialFluentResearchStyle } from "./styles/material-fluent";
import { neumorphismResearchStyle } from "./styles/neumorphism";
import { flatDesignResearchStyle } from "./styles/flat-design";
import { skeuomorphismResearchStyle } from "./styles/skeuomorphism";
import { claymorphismResearchStyle } from "./styles/claymorphism";
import { darkFuturisticResearchStyle } from "./styles/dark-futuristic";
import { web20GlossResearchStyle } from "./styles/web20-gloss";
import { ibmCarbonResearchStyle } from "./styles/ibm-carbon";
import { appleHigResearchStyle } from "./styles/apple-hig";
import type { ResearchStyle } from "../style";

/** The records after Modern SaaS, in catalog order: the twelve base migrations, then the ADR 0012 entries. */
export const migratedResearchStyles: readonly ResearchStyle[] = [
  minimalCleanResearchStyle,
  enterpriseAdminResearchStyle,
  editorialPortfolioResearchStyle,
  glassmorphismResearchStyle,
  neoBrutalismResearchStyle,
  materialFluentResearchStyle,
  neumorphismResearchStyle,
  flatDesignResearchStyle,
  skeuomorphismResearchStyle,
  claymorphismResearchStyle,
  darkFuturisticResearchStyle,
  web20GlossResearchStyle,
  ibmCarbonResearchStyle,
  appleHigResearchStyle,
];

export const migratedResearchStyleIds = new Set(
  migratedResearchStyles.map(({ id }) => id),
);
