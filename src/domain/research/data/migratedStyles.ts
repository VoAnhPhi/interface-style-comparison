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
import type { ResearchStyle } from "../style";

/** The twelve records migrated after Modern SaaS, in catalog order. */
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
];

export const migratedResearchStyleIds = new Set(
  migratedResearchStyles.map(({ id }) => id),
);
