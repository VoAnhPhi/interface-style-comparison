import { PRODUCT_CONTEXTS } from "./context";
import type { ResearchStyle, ResearchVersion } from "./style";
import {
  CLAIM_TYPES,
  COMPLEXITY_LEVELS,
  CONTENT_STATUSES,
  CORE_EVALUATION_CRITERIA,
  EVALUATION_CRITERIA,
  EXTENDED_EVALUATION_CRITERIA,
  EVALUATION_LEVELS,
  EVIDENCE_STRENGTHS,
  PRODUCT_FIT_LEVELS,
  PRODUCT_PLATFORMS,
  RESEARCH_SOURCE_TYPES,
  REVIEW_STATUSES,
  USAGE_CONTEXTS,
  type ClaimType,
  type ComplexityLevel,
  type ContentStatus,
  type EvaluationCriterion,
  type EvaluationLevel,
  type EvidenceStrength,
  type ProductFitLevel,
  type ProductPlatform,
  type ProductType,
  type ResearchSourceType,
  type ReviewStatus,
  type UsageContext,
} from "./vocabulary";

/**
 * Stable `/methodology` anchor ids (S3-MET-001). Dossier, Compare, and
 * Evolution link to these definitions, so the ids are a public contract.
 */
export const METHODOLOGY_SECTION_IDS = {
  workflow: "research-workflow",
  threeLayerRule: "three-layer-rule",
  criteria: "evaluation-criteria",
  evaluationLevels: "evaluation-levels",
  productFitLevels: "product-fit-levels",
  claimTypes: "claim-types",
  sourceTypes: "source-types",
  evidenceStrength: "evidence-strength",
  contentStatus: "content-status",
  comparisonRules: "comparison-rules",
  limitations: "limitations",
  versioning: "versioning",
  productContexts: "product-contexts",
  sameContextSpecimens: "same-context-specimens",
} as const;

export type MethodologySectionId =
  (typeof METHODOLOGY_SECTION_IDS)[keyof typeof METHODOLOGY_SECTION_IDS];

/** Anchor of the live dataset status panel at the top of `/methodology`. */
export const METHODOLOGY_DATASET_STATUS_ID = "dataset-status";

export function getCriterionAnchorId(criterion: EvaluationCriterion): string {
  return `criterion-${criterion}`;
}

export function getClaimTypeAnchorId(claimType: ClaimType): string {
  return `claim-type-${claimType}`;
}

export function getSourceTypeAnchorId(sourceType: ResearchSourceType): string {
  return `source-type-${sourceType}`;
}

export function getEvidenceStrengthAnchorId(strength: EvidenceStrength): string {
  return `evidence-strength-${strength}`;
}

export function getContentStatusAnchorId(
  status: ContentStatus | ReviewStatus,
): string {
  return `status-${status}`;
}

export function getEvaluationLevelAnchorId(level: EvaluationLevel): string {
  return `evaluation-level-${level}`;
}

export function getComplexityLevelAnchorId(level: ComplexityLevel): string {
  return `complexity-level-${level}`;
}

export function getProductFitLevelAnchorId(level: ProductFitLevel): string {
  return `product-fit-level-${level}`;
}

export function getProductContextAnchorId(productType: ProductType): string {
  return `product-context-${productType}`;
}

export const METHODOLOGY_RESEARCH_LAYER_IDS = [
  "style-principle",
  "demo-implementation",
  "research-interpretation",
] as const;

export type MethodologyResearchLayerId =
  (typeof METHODOLOGY_RESEARCH_LAYER_IDS)[number];

export function getResearchLayerAnchorId(
  layer: MethodologyResearchLayerId,
): string {
  return `layer-${layer}`;
}

/** The methodology contract is versioned separately from the research records. */
export const METHODOLOGY_VERSION = {
  version: "1.1.1",
  updatedAt: "2026-12-01",
} as const;

export const METHODOLOGY_INTRO = {
  eyebrow: "Research contract",
  title: "Methodology",
  lead:
    "Why this research can be trusted, and where it cannot. Methodology is part of the research itself: " +
    "every level, label, and source type used in dossiers and comparisons is defined here, together with " +
    "the rules that keep conclusions honest.",
  principle:
    "There is no best UI style. There is only a better fit for a product, its users, its context, and its constraints.",
  principleLabel: "Core research principle",
} as const;

export type MethodologyLink = {
  anchorId: string;
  label: string;
};

export type MethodologyValueLabel<Value extends string = string> = {
  value: Value;
  label: string;
};

/** One controlled-vocabulary definition with its stable anchor. */
export type MethodologyTerm<Value extends string = string> = {
  value: Value;
  anchorId: string;
  label: string;
  meaning: string;
  /** A rule or usage note that belongs to this definition. */
  note?: string;
  seeAlso?: readonly MethodologyLink[];
};

type TermCopy = {
  label: string;
  meaning: string;
  note?: string;
  seeAlso?: readonly MethodologyLink[];
};

export type MethodologySection = {
  id: MethodologySectionId;
  title: string;
  summary: string;
};

/** Page order of the methodology sections; the table of contents follows it. */
export const METHODOLOGY_SECTIONS = [
  {
    id: METHODOLOGY_SECTION_IDS.workflow,
    title: "Research workflow",
    summary:
      "Every style moves through the same eight steps, from discovery to publication. Each step leaves a record that the next step can check.",
  },
  {
    id: METHODOLOGY_SECTION_IDS.threeLayerRule,
    title: "Three-layer rule",
    summary:
      "Every dossier separates what defines a style, how this project demonstrates it, and what the project concludes. The three layers are never mixed.",
  },
  {
    id: METHODOLOGY_SECTION_IDS.criteria,
    title: "Evaluation criteria",
    summary:
      "Every style is evaluated against the same ten criteria: six core criteria that Compare puts side by side, and four extended criteria that dossiers show and Finder reads.",
  },
  {
    id: METHODOLOGY_SECTION_IDS.evaluationLevels,
    title: "Evaluation levels",
    summary:
      "Levels are controlled, qualitative conclusions. Each one carries its reasoning, and none of them is a score.",
  },
  {
    id: METHODOLOGY_SECTION_IDS.productContexts,
    title: "Product contexts",
    summary:
      "A style is never evaluated without a context. Context is split into product type, platform, and usage context so that one cannot stand in for another.",
  },
  {
    id: METHODOLOGY_SECTION_IDS.productFitLevels,
    title: "Product fit levels",
    summary:
      "Product fit records how well a direction serves one product type. It is recorded separately from evaluation quality.",
  },
  {
    id: METHODOLOGY_SECTION_IDS.claimTypes,
    title: "Claim types",
    summary:
      "Every claim states what kind of claim it is, so a reader can tell a documented fact from a project inference or a demo choice.",
  },
  {
    id: METHODOLOGY_SECTION_IDS.sourceTypes,
    title: "Source types",
    summary:
      "Sources are ranked by type. Higher-priority sources settle factual claims; lower-priority sources help with discovery and vocabulary.",
  },
  {
    id: METHODOLOGY_SECTION_IDS.evidenceStrength,
    title: "Evidence strength",
    summary:
      "Evidence strength records how firmly a claim is supported, without turning qualitative research into a scientific-looking score.",
  },
  {
    id: METHODOLOGY_SECTION_IDS.contentStatus,
    title: "Content and review status",
    summary:
      "Content status tracks editorial completeness. Review status records the strongest review gate a record has completed.",
  },
  {
    id: METHODOLOGY_SECTION_IDS.comparisonRules,
    title: "Comparison rules",
    summary:
      "Compare places two or three directions side by side in one context and describes their trade-offs. It never names a winner.",
  },
  {
    id: METHODOLOGY_SECTION_IDS.sameContextSpecimens,
    title: "Same-context specimens",
    summary:
      "Specimens in one comparison solve the same business problem with the same content, so only the visual direction changes.",
  },
  {
    id: METHODOLOGY_SECTION_IDS.limitations,
    title: "Limitations",
    summary: "What this research cannot tell you yet, stated plainly.",
  },
  {
    id: METHODOLOGY_SECTION_IDS.versioning,
    title: "Versioning",
    summary:
      "Records and this methodology carry versions and dates, so a reader can tell what changed and when.",
  },
] as const satisfies readonly MethodologySection[];

export const METHODOLOGY_WORKFLOW_STEP_IDS = [
  "discover",
  "collect-sources",
  "classify",
  "decompose",
  "reproduce",
  "evaluate",
  "compare",
  "publish",
] as const;

export type MethodologyWorkflowStepId =
  (typeof METHODOLOGY_WORKFLOW_STEP_IDS)[number];

export type MethodologyWorkflowStep = {
  id: MethodologyWorkflowStepId;
  label: string;
  description: string;
  output: string;
};

export const METHODOLOGY_WORKFLOW_STEPS = [
  {
    id: "discover",
    label: "Discover",
    description:
      "Identify a direction that recurs in production interfaces, design-system documentation, or interface history, and record the names it is known by.",
    output: "A candidate record with a name, aliases, and a working summary.",
  },
  {
    id: "collect-sources",
    label: "Collect sources",
    description:
      "Gather sources in priority order, starting with official and design-system documentation. Each source records its type, a URL or local reference, its retrieval date, and its known limitations.",
    output: "A typed source list that later claims can cite.",
  },
  {
    id: "classify",
    label: "Classify",
    description:
      "Assign one or more classifications, the research eras, a maturity, and a production readiness. Maturity and production readiness are recorded separately, because an established direction can still be one to use selectively.",
    output: "Classification, era, maturity, and production readiness.",
  },
  {
    id: "decompose",
    label: "Decompose",
    description:
      "Break the direction into a definition, principles, distinguishing signals, and eight Visual DNA dimensions. Report chapters are not copied: claims and sources are extracted, classified, and normalized into the record, and every statement points to a typed claim.",
    output: "Definition, principles, signals, and Visual DNA linked to claims.",
  },
  {
    id: "reproduce",
    label: "Reproduce",
    description:
      "Build a local reference implementation and same-context specimens that make the principles visible. Tokens, blur, radius, and layout in these demos are implementation choices, not the style definition.",
    output: "A reference implementation and specimens labelled as implementation choices.",
  },
  {
    id: "evaluate",
    label: "Evaluate",
    description:
      "Assess the six core criteria and the fit for each of the ten product types. Every evaluation carries a level, a reason, strengths, risks, conditions, evidence, and a claim type. Missing research stays not evaluated.",
    output: "Six core evaluations and ten product-fit records per style.",
  },
  {
    id: "compare",
    label: "Compare",
    description:
      "Place two or three directions in the same business scenario and product context, then describe their trade-offs in conditional language.",
    output: "Context-aware trade-offs, never a winner.",
  },
  {
    id: "publish",
    label: "Publish",
    description:
      "Published research needs a definition, classification, principles, Visual DNA, six core evaluations, product fit, and either sources or an explicit interpretation declaration, plus at least one completed review gate. Until then a record stays draft, incomplete, or under review, with its missing parts labelled.",
    output: "A versioned record with its content status, review status, and update date.",
  },
] as const satisfies readonly MethodologyWorkflowStep[];

export type MethodologyResearchLayer = {
  id: MethodologyResearchLayerId;
  anchorId: string;
  marker: string;
  label: string;
  question: string;
  description: string;
  /** Claim types that usually carry statements in this layer. */
  claimTypes: readonly ClaimType[];
  example: string;
};

export const METHODOLOGY_RESEARCH_LAYERS: readonly MethodologyResearchLayer[] = [
  {
    id: "style-principle",
    anchorId: getResearchLayerAnchorId("style-principle"),
    marker: "A",
    label: "Style principle",
    question: "What defines the style?",
    description:
      "What remains recognizably true across valid examples of the style: its hierarchy, composition, density, surface treatment, and interaction emphasis. A color, typeface, radius, or spacing scale does not by itself define a style.",
    claimTypes: ["documented-fact", "production-observation"],
    example:
      "Glassmorphism layers translucent surfaces over a background that stays visible behind the content.",
  },
  {
    id: "demo-implementation",
    anchorId: getResearchLayerAnchorId("demo-implementation"),
    marker: "B",
    label: "Demo implementation",
    question: "How does this project choose to illustrate the style?",
    description:
      "The tokens, renderer, scene, and specimens this repository uses to make a principle visible in one local layout. A demo is evidence, not a canonical template, and another team can implement the same direction differently.",
    claimTypes: ["implementation-choice"],
    example:
      "The local Glassmorphism specimen picks one blur strength, tint, and backdrop. Those values illustrate the direction without defining it.",
  },
  {
    id: "research-interpretation",
    anchorId: getResearchLayerAnchorId("research-interpretation"),
    marker: "C",
    label: "Research interpretation",
    question: "What does the project conclude after comparing and observing?",
    description:
      "Evaluations, product fit, comparisons, and historical synthesis. Interpretation is labelled as a project inference or a historical interpretation, and it always states its reasoning and conditions.",
    claimTypes: ["project-inference", "historical-interpretation"],
    example:
      "Glassmorphism as a dominant visual system has lower suitability for dense dashboards. Selective use for overlays or navigation may still be appropriate.",
  },
];

export const METHODOLOGY_LAYER_RULE =
  "The layers are never mixed: a demo token cannot become a principle, and an interpretation cannot be presented as a documented fact.";

function linkTo(anchorId: string, label: string): MethodologyLink {
  return { anchorId, label };
}

/** Anchor of the complexity scale block inside the evaluation levels section. */
export const METHODOLOGY_COMPLEXITY_SCALE_ID = "complexity-scale";

export type MethodologyCriterionStatus = "core" | "extended";

export type MethodologyCriterion = MethodologyTerm<EvaluationCriterion> & {
  status: MethodologyCriterionStatus;
  question: string;
  /** Aspects the evaluation reasons about. */
  considers: readonly string[];
};

type CriterionCopy = TermCopy & {
  question: string;
  considers: readonly string[];
};

const CRITERION_COPY: Record<EvaluationCriterion, CriterionCopy> = {
  usability: {
    label: "Usability",
    question: "How clearly can people understand the interface and complete their work?",
    meaning:
      "How well the direction supports understanding an interface and completing tasks in it, including over long sessions.",
    considers: [
      "Interaction clarity",
      "Hierarchy",
      "Learnability",
      "Scanning",
      "Task completion",
      "Long-session comfort",
    ],
  },
  accessibility: {
    label: "Accessibility",
    question: "Does the direction stay perceivable and operable for people with different abilities?",
    meaning:
      "How well the direction keeps content perceivable and controls operable, including with assistive technologies.",
    considers: [
      "Contrast",
      "Readability",
      "Affordance",
      "State distinction",
      "Motion dependency",
      "Keyboard interaction",
      "Background interference",
    ],
  },
  "implementation-complexity": {
    label: "Implementation complexity",
    question: "How much engineering cost does the direction add?",
    meaning:
      "The engineering cost of building and keeping the direction robust across components, rendering, and devices.",
    considers: [
      "CSS",
      "Components",
      "Rendering",
      "Responsive behavior",
      "Motion",
      "Fallbacks",
    ],
    note:
      "Uses the complexity scale from low to very high instead of evaluation levels. Complexity describes cost, not quality.",
    seeAlso: [linkTo(METHODOLOGY_COMPLEXITY_SCALE_ID, "Implementation complexity scale")],
  },
  scalability: {
    label: "Scalability",
    question: "Does the direction hold up as the product grows?",
    meaning:
      "The ability to support more components, workflows, screens, and breakpoints, a larger design system, and long-term maintenance.",
    considers: [
      "More components",
      "More workflows",
      "More screens",
      "More breakpoints",
      "A larger design system",
      "Long-term maintenance",
    ],
  },
  "information-density": {
    label: "Information density",
    question: "How much information and how many actions can the direction carry?",
    meaning:
      "Support for dense data, many actions, tables, long forms, dashboards, and scan-heavy content.",
    considers: [
      "Dense data",
      "Many actions",
      "Tables",
      "Long forms",
      "Dashboards",
      "Scan-heavy content",
    ],
    note: "High or low density is descriptive. Neither is inherently positive or negative.",
  },
  "visual-expression": {
    label: "Visual expression",
    question: "How much identity and atmosphere can the direction express?",
    meaning:
      "The direction's capacity for identity, atmosphere, memorability, brand distinction, and expressive composition.",
    considers: [
      "Identity",
      "Atmosphere",
      "Memorability",
      "Brand distinction",
      "Expressive composition",
    ],
    note: "This criterion is never renamed to beauty, which cannot be treated as an absolute measure.",
  },
  maintainability: {
    label: "Maintainability",
    question: "Can the direction's tokens, components, and exceptions stay consistent over time?",
    meaning:
      "How easily a team can keep the direction's tokens, components, and exceptions consistent as the product changes.",
    considers: [
      "Token coverage",
      "Component reuse",
      "Exceptions and fallbacks",
      "Asset dependence",
      "Documented system support",
    ],
  },
  "performance-risk": {
    label: "Performance risk",
    question: "Could the direction's rendering cost slow the interface down?",
    meaning:
      "How likely the direction's rendering, compositing, and asset cost is to slow an interface, especially on low-end and mobile devices.",
    considers: [
      "Compositing and paint cost",
      "Asset weight",
      "Motion cost",
      "Low-power fallbacks",
    ],
    note:
      "Uses the complexity scale from low to very high, where higher means more risk: low is flat fills, borders, and little imagery; medium adds layered shadows, gradients, web fonts, or moderate imagery; high depends on blur over large areas, heavy textures or photography, or many stacked shadows; very high depends on continuously animated blur, 3D, or video backdrops.",
    seeAlso: [linkTo(METHODOLOGY_COMPLEXITY_SCALE_ID, "Complexity scale")],
  },
  "responsive-adaptability": {
    label: "Responsive adaptability",
    question: "Does the direction survive the move between screen sizes?",
    meaning:
      "How well the direction keeps its character and usability across desktop, tablet, and mobile layouts.",
    considers: [
      "Signature on small screens",
      "Reflow",
      "Touch targets",
      "Documented responsive guidance",
    ],
  },
  "brand-distinctiveness": {
    label: "Brand distinctiveness",
    question: "Can the direction set a product apart within its category?",
    meaning: "How strongly the direction can distinguish a product from others in its category.",
    considers: [
      "Template and platform-default risk",
      "Market saturation",
      "Room for brand tokens",
      "Novelty half-life",
    ],
    note:
      "Visual expression asks how much expressive range a direction has; brand distinctiveness asks how ownable the look is among products that already use it.",
  },
};

const CORE_CRITERION_SET = new Set<string>(CORE_EVALUATION_CRITERIA);

/** All ten criteria in vocabulary order: the six core criteria first, then the four extended ones. */
export const METHODOLOGY_CRITERIA: readonly MethodologyCriterion[] =
  EVALUATION_CRITERIA.map((criterion) => {
    const copy = CRITERION_COPY[criterion];
    const status: MethodologyCriterionStatus = CORE_CRITERION_SET.has(criterion)
      ? "core"
      : "extended";

    return {
      value: criterion,
      anchorId: getCriterionAnchorId(criterion),
      ...copy,
      status,
    };
  });

/**
 * A level either records a researched conclusion or records honestly that
 * there is none (`not-applicable`, `not-evaluated`).
 */
export type MethodologyLevelKind = "conclusion" | "no-conclusion";

export type MethodologyEvaluationLevel = MethodologyTerm<EvaluationLevel> & {
  kind: MethodologyLevelKind;
};

export type MethodologyProductFitLevel = MethodologyTerm<ProductFitLevel> & {
  kind: MethodologyLevelKind;
};

export type MethodologyComplexityLevel = MethodologyTerm<ComplexityLevel>;

const EVALUATION_LEVEL_COPY: Record<
  EvaluationLevel,
  TermCopy & { kind: MethodologyLevelKind }
> = {
  "very-strong": {
    kind: "conclusion",
    label: "Very strong",
    meaning: "The direction supports the criterion across typical uses, with few conditions.",
  },
  strong: {
    kind: "conclusion",
    label: "Strong",
    meaning: "The direction supports the criterion in most uses, and its conditions are routine to meet.",
  },
  moderate: {
    kind: "conclusion",
    label: "Moderate",
    meaning: "The direction supports the criterion with clear trade-offs or conditions that need attention.",
    note: "Moderate is a researched conclusion. It is never a placeholder for unknown data.",
    seeAlso: [linkTo(getEvaluationLevelAnchorId("not-evaluated"), "Not evaluated")],
  },
  "requires-care": {
    kind: "conclusion",
    label: "Requires care",
    meaning:
      "The criterion can be met only with deliberate controls. Without them, the risk is real.",
    note:
      "Example: transparent surfaces make effective contrast depend on background content, so accessibility requires care.",
  },
  weak: {
    kind: "conclusion",
    label: "Weak",
    meaning:
      "The direction works against the criterion in most uses, and mitigation is costly or changes the direction itself.",
  },
  "not-applicable": {
    kind: "no-conclusion",
    label: "Not applicable",
    meaning: "The criterion does not apply to this direction or context.",
    note: "Not applicable is a finding about the criterion, not a gap in the research.",
  },
  "not-evaluated": {
    kind: "no-conclusion",
    label: "Not evaluated",
    meaning:
      "Research or evidence is insufficient to assign a level, so the record says so instead of guessing.",
    note: "Dossiers and Compare show not evaluated as it is. It is never converted to moderate.",
    seeAlso: [linkTo(getEvidenceStrengthAnchorId("insufficient"), "Insufficient evidence")],
  },
};

export const METHODOLOGY_EVALUATION_LEVELS: readonly MethodologyEvaluationLevel[] =
  EVALUATION_LEVELS.map((level) => ({
    value: level,
    anchorId: getEvaluationLevelAnchorId(level),
    ...EVALUATION_LEVEL_COPY[level],
  }));

const COMPLEXITY_LEVEL_COPY: Record<ComplexityLevel, TermCopy> = {
  low: {
    label: "Low",
    meaning: "Standard CSS and components carry the direction, with few fallbacks.",
  },
  medium: {
    label: "Medium",
    meaning: "Needs coordinated tokens, some custom components, or extra interaction states.",
  },
  high: {
    label: "High",
    meaning:
      "Needs custom rendering, layered effects, or careful fallbacks to stay robust across browsers and devices.",
  },
  "very-high": {
    label: "Very high",
    meaning:
      "Needs specialized rendering, assets, or motion systems, with significant fallback and testing cost.",
  },
};

export const METHODOLOGY_COMPLEXITY_LEVELS: readonly MethodologyComplexityLevel[] =
  COMPLEXITY_LEVELS.map((level) => ({
    value: level,
    anchorId: getComplexityLevelAnchorId(level),
    ...COMPLEXITY_LEVEL_COPY[level],
  }));

export const METHODOLOGY_COMPLEXITY_NOTE =
  "This scale has no not-evaluated value yet. Where a level is an estimate rather than a completed evaluation, its reason says so.";

export const METHODOLOGY_EVALUATION_RULES: readonly string[] = [
  "Every published evaluation has a non-empty reason and lists its strengths, risks, conditions, evidence, and claim type.",
  "Levels are qualitative. No decimal ratings, percentages, or overall scores are published, because no documented quantitative method exists.",
  "Moderate is never used as a fallback for unknown data. Missing research stays not evaluated.",
  "Not applicable and not evaluated are never interchangeable: one says the criterion does not apply, the other says the research has not been done.",
  "Descriptive scales rank nothing. A very high Visual DNA level is not better than a medium one, and a high implementation complexity is a cost to plan for, not a weakness.",
];

const PLATFORM_LABELS: Record<ProductPlatform, string> = {
  "responsive-web": "Responsive web",
  "desktop-web": "Desktop web",
  "mobile-web": "Mobile web",
  "native-mobile": "Native mobile",
  "desktop-application": "Desktop application",
  "cross-platform": "Cross-platform",
};

const USAGE_CONTEXT_LABELS: Record<UsageContext, string> = {
  "frequent-daily-use": "Frequent daily use",
  "long-session": "Long session",
  "short-session": "Short session",
  "data-heavy": "Data-heavy",
  "task-heavy": "Task-heavy",
  transactional: "Transactional",
  "content-reading": "Content reading",
  "brand-discovery": "Brand discovery",
  "accessibility-critical": "Accessibility-critical",
};

export type MethodologyProductContext = MethodologyTerm<ProductType> & {
  usageContextHints: readonly MethodologyValueLabel<UsageContext>[];
};

/** The ten product types, described by the canonical product contexts. */
export const METHODOLOGY_PRODUCT_CONTEXTS: readonly MethodologyProductContext[] =
  PRODUCT_CONTEXTS.map((context) => ({
    value: context.id,
    anchorId: getProductContextAnchorId(context.id),
    label: context.name,
    meaning: context.purpose,
    usageContextHints: context.usageContextHints.map((usageContext) => ({
      value: usageContext,
      label: USAGE_CONTEXT_LABELS[usageContext],
    })),
  }));

export type MethodologyContextDomainId =
  | "product-type"
  | "product-platform"
  | "usage-context";

export type MethodologyContextDomain = {
  id: MethodologyContextDomainId;
  label: string;
  question: string;
  meaning: string;
  /** Controlled values of the domain. */
  values: readonly MethodologyValueLabel[];
  example: string;
};

export const METHODOLOGY_CONTEXT_DOMAINS: readonly MethodologyContextDomain[] = [
  {
    id: "product-type",
    label: "Product type",
    question: "What kind of product is it?",
    meaning:
      "The business category a style is evaluated against. Product fit is recorded once for each product type.",
    values: PRODUCT_CONTEXTS.map((context) => ({
      value: context.id,
      label: context.name,
    })),
    example: "Dashboard / Admin, Documentation, or E-commerce.",
  },
  {
    id: "product-platform",
    label: "Platform",
    question: "Where does it run?",
    meaning: "The delivery surface. A mobile app is a platform description, not a product type.",
    values: PRODUCT_PLATFORMS.map((platform) => ({
      value: platform,
      label: PLATFORM_LABELS[platform],
    })),
    example: "The same dashboard can ship as responsive web or as a desktop application.",
  },
  {
    id: "usage-context",
    label: "Usage context",
    question: "How is it used?",
    meaning: "The usage pattern that shapes priorities. One product can have several at once.",
    values: USAGE_CONTEXTS.map((usageContext) => ({
      value: usageContext,
      label: USAGE_CONTEXT_LABELS[usageContext],
    })),
    example:
      "A financial dashboard can be frequent daily use, long session, data-heavy, and accessibility-critical at the same time.",
  },
];

export const METHODOLOGY_CONTEXT_NOTES: readonly string[] = [
  "Keeping the three domains apart stops one from standing in for another. A dashboard can ship as responsive web or as a desktop application, and a marketing page and a documentation site can share a platform while being used in opposite ways.",
  "Product fit is recorded per product type. Platform and usage context refine a decision instead of multiplying product types, and they become inputs for later recommendations.",
  "Compare also offers a general context. It describes differences in characteristics without a product type, so it makes no strong fit claims.",
];

const PRODUCT_FIT_LEVEL_COPY: Record<
  ProductFitLevel,
  TermCopy & { kind: MethodologyLevelKind }
> = {
  excellent: {
    kind: "conclusion",
    label: "Excellent",
    meaning: "The direction can serve as the primary system for this product type, with few conditions.",
  },
  high: {
    kind: "conclusion",
    label: "High",
    meaning: "A strong primary fit whose conditions are routine for this product type.",
  },
  medium: {
    kind: "conclusion",
    label: "Medium",
    meaning: "Workable as the primary direction when its conditions and risks are actively managed.",
  },
  low: {
    kind: "conclusion",
    label: "Low",
    meaning: "A weak primary fit for this product type, although individual elements may still be borrowed.",
  },
  "use-selectively": {
    kind: "conclusion",
    label: "Use selectively",
    meaning:
      "Appropriate for selected components or surfaces, such as overlays or navigation, rather than the complete interface system.",
  },
  "not-recommended": {
    kind: "conclusion",
    label: "Not recommended",
    meaning: "The direction works against the core needs of this product type.",
  },
  "not-evaluated": {
    kind: "no-conclusion",
    label: "Not evaluated",
    meaning: "Fit has not been researched for this product type yet.",
    note: "A not evaluated fit is never presented as a recommendation in either direction.",
  },
};

export const METHODOLOGY_PRODUCT_FIT_LEVELS: readonly MethodologyProductFitLevel[] =
  PRODUCT_FIT_LEVELS.map((level) => ({
    value: level,
    anchorId: getProductFitLevelAnchorId(level),
    ...PRODUCT_FIT_LEVEL_COPY[level],
  }));

export const METHODOLOGY_PRODUCT_FIT_RULES: readonly string[] = [
  "Evaluation quality and product fit are separate. Glassmorphism may be use selectively for a dashboard because it can work for overlays or navigation without suiting the complete interface system.",
  "Every fit record carries a reason, strengths, risks, conditions, evidence, and a claim type.",
  "Fit statements avoid binary verdicts. Instead of “Glassmorphism is bad for dashboards”, a record says “Glassmorphism as a dominant visual system has lower suitability for dense dashboards. Selective use may still be appropriate.”",
  "Strong fit claims need a concrete product type. The general comparison context makes none.",
];

export type MethodologyClaimType = MethodologyTerm<ClaimType> & {
  requirement: string;
  layer: MethodologyResearchLayerId;
};

const CLAIM_TYPE_COPY: Record<
  ClaimType,
  TermCopy & { requirement: string; layer: MethodologyResearchLayerId }
> = {
  "documented-fact": {
    label: "Documented fact",
    meaning: "Directly supported by an authoritative or reliable source.",
    requirement: "Cites at least one source.",
    layer: "style-principle",
  },
  "production-observation": {
    label: "Production observation",
    meaning: "Based on observing an active production interface.",
    requirement: "Carries an interpretation note that records what was observed.",
    layer: "style-principle",
  },
  "historical-interpretation": {
    label: "Historical interpretation",
    meaning: "The project's synthesis of historical change.",
    requirement:
      "Carries an interpretation note. History stays interpretation unless a cited source documents it.",
    layer: "research-interpretation",
  },
  "project-inference": {
    label: "Project inference",
    meaning: "A conclusion inferred from multiple observations or sources.",
    requirement: "Carries an interpretation note that states the reasoning.",
    layer: "research-interpretation",
  },
  "implementation-choice": {
    label: "Implementation choice",
    meaning: "A local demo decision such as blur, radius, or layout treatment.",
    requirement: "Carries an interpretation note. It never defines the style.",
    layer: "demo-implementation",
  },
};

export const METHODOLOGY_CLAIM_TYPES: readonly MethodologyClaimType[] =
  CLAIM_TYPES.map((claimType) => ({
    value: claimType,
    anchorId: getClaimTypeAnchorId(claimType),
    ...CLAIM_TYPE_COPY[claimType],
  }));

export const METHODOLOGY_CLAIM_TYPE_NOTE =
  "Every evaluation, product-fit record, and relationship states its claim type. Evidence may be absent for a clearly labelled interpretation, but the claim type is never omitted.";

export type MethodologySourceType = MethodologyTerm<ResearchSourceType> & {
  /** Rank in the source priority order; historical and academic sources share rank 4. */
  priority: number;
};

const SOURCE_TYPE_COPY: Record<ResearchSourceType, TermCopy & { priority: number }> = {
  "official-documentation": {
    priority: 1,
    label: "Official documentation",
    meaning:
      "Documentation published by the organization that owns the platform, standard, or product being described, such as WCAG or a platform vendor's guidelines.",
  },
  "design-system-documentation": {
    priority: 2,
    label: "Design system documentation",
    meaning:
      "Published guidance from a design system, such as Material, Fluent, or Carbon, covering tokens, components, and behavior.",
  },
  "production-reference": {
    priority: 3,
    label: "Production reference",
    meaning: "A live production interface, observed directly and recorded with its retrieval date.",
  },
  "historical-source": {
    priority: 4,
    label: "Historical source",
    meaning:
      "Records from the period being described, such as archived product pages, release notes, or contemporary reporting.",
  },
  "academic-source": {
    priority: 4,
    label: "Academic source",
    meaning: "Peer-reviewed or academic research on interface design, perception, or accessibility.",
  },
  "industry-analysis": {
    priority: 5,
    label: "Industry analysis",
    meaning: "Analysis from practitioners, research firms, or design publications.",
  },
  "community-source": {
    priority: 6,
    label: "Community source",
    meaning:
      "Community writing, galleries, and discussions. Useful for discovery and vocabulary, and the weakest support for factual claims.",
  },
};

/** Source types in priority order (stable for the shared fourth rank). */
export const METHODOLOGY_SOURCE_TYPES: readonly MethodologySourceType[] =
  RESEARCH_SOURCE_TYPES.map((sourceType) => ({
    value: sourceType,
    anchorId: getSourceTypeAnchorId(sourceType),
    ...SOURCE_TYPE_COPY[sourceType],
  })).sort((first, second) => first.priority - second.priority);

export const METHODOLOGY_SOURCE_RULES: readonly string[] = [
  "When sources disagree on a factual claim, the higher-priority source wins. Historical and academic sources share the fourth rank.",
  "Every source records its type, a URL or local reference, its known limitations, and its retrieval date when it was read online.",
  "Every critical claim links to at least one source or is marked as an inference.",
];

const EVIDENCE_STRENGTH_COPY: Record<EvidenceStrength, TermCopy> = {
  primary: {
    label: "Primary",
    meaning:
      "Stated directly by one cited source: official or design-system documentation, an original study, or a named author's own published statement.",
    note:
      "A claim can cite a second source and stay primary when that source only repeats the first, such as a review quoting the original author.",
  },
  corroborated: {
    label: "Corroborated",
    meaning: "Two or more independent sources agree.",
    note: "A claim that cites fewer than two sources is never corroborated; the dataset validator rejects it.",
  },
  observational: {
    label: "Observational",
    meaning:
      "Based on the project's direct observation of production interfaces or of its local renderer, rather than on documentation.",
  },
  interpretive: {
    label: "Interpretive",
    meaning:
      "The project's synthesis. The argument is stated, but no source settles it.",
  },
  insufficient: {
    label: "Insufficient",
    meaning: "There is not enough evidence to support a conclusion yet.",
    note: "Insufficient evidence keeps the related evaluation or fit not evaluated.",
    seeAlso: [linkTo(getEvaluationLevelAnchorId("not-evaluated"), "Not evaluated")],
  },
};

export const METHODOLOGY_EVIDENCE_STRENGTHS: readonly MethodologyTerm<EvidenceStrength>[] =
  EVIDENCE_STRENGTHS.map((strength) => ({
    value: strength,
    anchorId: getEvidenceStrengthAnchorId(strength),
    ...EVIDENCE_STRENGTH_COPY[strength],
  }));

const CONTENT_STATUS_COPY: Record<ContentStatus, TermCopy> = {
  draft: {
    label: "Draft",
    meaning: "Being authored.",
  },
  "under-review": {
    label: "Under review",
    meaning: "Content exists, but research, sources, or consistency are still being checked.",
  },
  published: {
    label: "Published",
    meaning:
      "Eligible for official product display. Published content has passed at least one review gate.",
  },
  incomplete: {
    label: "Incomplete",
    meaning: "Missing one or more required sections. The missing parts are labelled, never invented.",
  },
  "needs-update": {
    label: "Needs update",
    meaning: "Previously complete, but now needs re-validation.",
  },
  archived: {
    label: "Archived",
    meaning: "Retained for reference, but no longer maintained as active content.",
  },
};

export const METHODOLOGY_CONTENT_STATUSES: readonly MethodologyTerm<ContentStatus>[] =
  CONTENT_STATUSES.map((status) => ({
    value: status,
    anchorId: getContentStatusAnchorId(status),
    ...CONTENT_STATUS_COPY[status],
  }));

const REVIEW_STATUS_COPY: Record<ReviewStatus, TermCopy> = {
  "not-reviewed": {
    label: "Not reviewed",
    meaning: "No review gate has been completed.",
  },
  "research-reviewed": {
    label: "Research reviewed",
    meaning: "Sources and claims have been checked against the research.",
  },
  "content-reviewed": {
    label: "Content reviewed",
    meaning: "Wording, structure, and consistency have been reviewed.",
  },
  "implementation-reviewed": {
    label: "Implementation reviewed",
    meaning: "The reference implementation and specimens have been checked against the record.",
  },
  approved: {
    label: "Approved",
    meaning: "A named reviewer approved the record on a recorded date.",
  },
};

export const METHODOLOGY_REVIEW_STATUSES: readonly MethodologyTerm<ReviewStatus>[] =
  REVIEW_STATUSES.map((status) => ({
    value: status,
    anchorId: getContentStatusAnchorId(status),
    ...REVIEW_STATUS_COPY[status],
  }));

/** A numbered rule or limitation with its own stable anchor. */
export type MethodologyRule = {
  id: string;
  anchorId: string;
  title: string;
  detail: string;
  seeAlso?: readonly MethodologyLink[];
};

export const METHODOLOGY_COMPARISON_RULES: readonly MethodologyRule[] = [
  {
    id: "two-or-three-styles",
    title: "Two or three styles",
    detail:
      "Compare needs at least two styles and accepts at most three. Duplicate and unknown slugs are removed, the first three valid styles are kept, and fewer than two shows an explicit selection state.",
  },
  {
    id: "no-winner",
    title: "No winner",
    detail:
      "Compare never shows a winner, a best style, or an overall score. There is no globally best style, only a better fit for a context.",
  },
  {
    id: "conditional-language",
    title: "Conditional language",
    detail:
      "Conclusions are written as conditions, such as “Choose A when…” and “Use B selectively when…”.",
  },
  {
    id: "general-context",
    title: "General context makes no strong fit claims",
    detail:
      "The general context describes differences in characteristics. Strong product-fit statements need a concrete product type.",
  },
  {
    id: "missing-stays-visible",
    title: "Missing research stays visible",
    detail:
      "A missing evaluation is shown as not evaluated in the comparison. It is never filled in to complete a row.",
  },
  {
    id: "shareable-state",
    title: "Shareable state",
    detail:
      "The URL holds the selected styles and context, so a comparison can be reloaded, bookmarked, and shared.",
  },
].map((rule) => ({ ...rule, anchorId: `comparison-rule-${rule.id}` }));

export type MethodologySpecimenRules = {
  shared: readonly string[];
  mayVary: readonly string[];
  boundary: string;
  example: string;
  note: string;
};

export const METHODOLOGY_SPECIMEN_RULES: MethodologySpecimenRules = {
  shared: [
    "Business scenario",
    "User goal",
    "Content and data",
    "Functionality",
    "Information hierarchy",
    "Task flow",
    "Semantic structure",
  ],
  mayVary: [
    "Typography and color",
    "Surfaces, borders, radius, and shadow",
    "Spacing and visual density",
    "Motion",
    "Visual grouping and decoration",
    "Secondary alignment and navigation treatment",
  ],
  boundary:
    "No specimen may change the underlying business task to make one direction look better.",
  example:
    "A dashboard comparison keeps the same revenue, orders, conversion, transactions, and required actions in every specimen.",
  note:
    "Specimens are implementation choices. They show each direction solving the same problem; they do not define the direction.",
};

/** Date of the latest AI-assisted research pass over the style records. */
export const METHODOLOGY_AI_RESEARCH_PASS_DATE = "2026-11-28";

export const METHODOLOGY_LIMITATIONS: readonly MethodologyRule[] = [
  {
    id: "project-authored",
    title: "Research is authored by this project",
    detail:
      `Every record is written by this project with AI-assisted research; the latest pass is dated ${METHODOLOGY_AI_RESEARCH_PASS_DATE}. ` +
      "An approved record was approved as a whole by the project owner. Its sources and claims keep the status of the " +
      "research pass that checked them, so approval does not mean each source was checked by hand. Approved levels and " +
      "fit remain the project's judgment; a record without that status is still a research draft.",
  },
  {
    id: "demos-are-choices",
    title: "Visual demos are implementation choices",
    detail:
      "Specimens, token recipes, and renderers show one way to build a direction. They are not official definitions, and another team can implement the same direction differently.",
  },
  {
    id: "sources-are-dated",
    title: "Sources reflect their retrieval date",
    detail:
      "Production interfaces and documentation change. Each source records when it was retrieved, and the current version of a page may differ from what was read.",
  },
  {
    id: "history-is-interpretation",
    title: "History is interpretation unless sourced",
    detail:
      "Timelines, transitions, and relationships are the project's synthesis. Only claims marked as documented facts are backed by a cited source, and a stored relationship never implies causation without evidence.",
  },
  {
    id: "levels-are-not-measurements",
    title: "Levels are not measurements",
    detail:
      "Evaluation levels summarize reasoning. They are not results of user testing, accessibility audits, or performance benchmarks, and no numeric score is derived from them.",
  },
  {
    id: "coverage-is-uneven",
    title: "Coverage is uneven",
    detail:
      "Some criteria and product contexts remain not evaluated. The dataset status at the top of this page shows the current gaps.",
    seeAlso: [linkTo(METHODOLOGY_DATASET_STATUS_ID, "Current dataset status")],
  },
].map((limitation) => ({ ...limitation, anchorId: `limitation-${limitation.id}` }));

export type MethodologyVersionField = {
  field: keyof ResearchVersion;
  anchorId: string;
  label: string;
  meaning: string;
};

const VERSION_FIELD_ANCHORS: Record<keyof ResearchVersion, string> = {
  schemaVersion: "version-field-schema-version",
  contentVersion: "version-field-content-version",
  updatedAt: "version-field-updated-at",
};

export function getVersionFieldAnchorId(field: keyof ResearchVersion): string {
  return VERSION_FIELD_ANCHORS[field];
}

export const METHODOLOGY_VERSION_FIELDS: readonly MethodologyVersionField[] = ([
  {
    field: "schemaVersion",
    label: "Schema version",
    meaning:
      "The version of the record structure. It changes when fields or controlled vocabularies change shape.",
  },
  {
    field: "contentVersion",
    label: "Content version",
    meaning:
      "The version of the research content. It changes when definitions, evaluations, product fit, relationships, or sources change.",
  },
  {
    field: "updatedAt",
    label: "Updated",
    meaning: "The date of the last content change, written as YYYY-MM-DD.",
  },
] satisfies readonly Omit<MethodologyVersionField, "anchorId">[]).map((field) => ({
  ...field,
  anchorId: getVersionFieldAnchorId(field.field),
}));

export const METHODOLOGY_VERSIONING_NOTES: readonly string[] = [
  "Review metadata also records who reviewed a record and when, so a reader can see how old the latest review is.",
  "This methodology has its own version. Anchor ids on this page are stable, so dossiers, Compare, and Evolution can link to a definition without breaking when its wording changes.",
];

/** Every anchor id rendered by `/methodology`, for link validation. */
export const METHODOLOGY_ANCHOR_IDS: readonly string[] = [
  METHODOLOGY_DATASET_STATUS_ID,
  ...METHODOLOGY_SECTIONS.map(({ id }) => id),
  ...METHODOLOGY_RESEARCH_LAYERS.map(({ anchorId }) => anchorId),
  ...METHODOLOGY_CRITERIA.map(({ anchorId }) => anchorId),
  ...METHODOLOGY_EVALUATION_LEVELS.map(({ anchorId }) => anchorId),
  METHODOLOGY_COMPLEXITY_SCALE_ID,
  ...METHODOLOGY_COMPLEXITY_LEVELS.map(({ anchorId }) => anchorId),
  ...METHODOLOGY_PRODUCT_CONTEXTS.map(({ anchorId }) => anchorId),
  ...METHODOLOGY_PRODUCT_FIT_LEVELS.map(({ anchorId }) => anchorId),
  ...METHODOLOGY_CLAIM_TYPES.map(({ anchorId }) => anchorId),
  ...METHODOLOGY_SOURCE_TYPES.map(({ anchorId }) => anchorId),
  ...METHODOLOGY_EVIDENCE_STRENGTHS.map(({ anchorId }) => anchorId),
  ...METHODOLOGY_CONTENT_STATUSES.map(({ anchorId }) => anchorId),
  ...METHODOLOGY_REVIEW_STATUSES.map(({ anchorId }) => anchorId),
  ...METHODOLOGY_COMPARISON_RULES.map(({ anchorId }) => anchorId),
  ...METHODOLOGY_LIMITATIONS.map(({ anchorId }) => anchorId),
  ...METHODOLOGY_VERSION_FIELDS.map(({ anchorId }) => anchorId),
];

export type MethodologyCount<Value extends string = string> = {
  value: Value;
  count: number;
};

export type MethodologyDatasetStatus = {
  recordCount: number;
  /** Every content status in vocabulary order, including zero counts. */
  contentStatuses: readonly MethodologyCount<ContentStatus>[];
  /** Every review status in vocabulary order, including zero counts. */
  reviewStatuses: readonly MethodologyCount<ReviewStatus>[];
  /** Distinct schema versions, newest first. */
  schemaVersions: readonly MethodologyCount[];
  /** Distinct content versions, newest first. */
  contentVersions: readonly MethodologyCount[];
  earliestUpdatedAt: string | null;
  latestUpdatedAt: string | null;
  /** Six core evaluations per record. */
  coreEvaluationCount: number;
  notEvaluatedCoreEvaluationCount: number;
  notApplicableCoreEvaluationCount: number;
  /** Four extended evaluations per record. */
  extendedEvaluationCount: number;
  notEvaluatedExtendedEvaluationCount: number;
  productFitCount: number;
  notEvaluatedProductFitCount: number;
};

function countValues<Value extends string>(
  values: readonly Value[],
  order: readonly Value[],
): MethodologyCount<Value>[] {
  const counts = new Map<Value, number>(order.map((value) => [value, 0]));
  values.forEach((value) => counts.set(value, (counts.get(value) ?? 0) + 1));

  return Array.from(counts, ([value, count]) => ({ value, count }));
}

function countVersions(values: readonly string[]): MethodologyCount[] {
  const counts = new Map<string, number>();
  values.forEach((value) => counts.set(value, (counts.get(value) ?? 0) + 1));

  return Array.from(counts, ([value, count]) => ({ value, count })).sort(
    (first, second) =>
      second.value.localeCompare(first.value, undefined, { numeric: true }),
  );
}

/**
 * Summarizes the live normalized records for the `/methodology` dataset
 * status panel. Counts only; it never derives a score.
 */
export function summarizeMethodologyDataset(
  styles: readonly ResearchStyle[],
): MethodologyDatasetStatus {
  let notEvaluatedCoreEvaluationCount = 0;
  let notApplicableCoreEvaluationCount = 0;
  let notEvaluatedExtendedEvaluationCount = 0;
  let productFitCount = 0;
  let notEvaluatedProductFitCount = 0;

  styles.forEach((style) => {
    CORE_EVALUATION_CRITERIA.forEach((criterion) => {
      const level: string = style.evaluations[criterion].level;

      if (level === "not-evaluated") {
        notEvaluatedCoreEvaluationCount += 1;
      } else if (level === "not-applicable") {
        notApplicableCoreEvaluationCount += 1;
      }
    });

    EXTENDED_EVALUATION_CRITERIA.forEach((criterion) => {
      const level: string = style.extendedEvaluations[criterion].level;

      if (level === "not-evaluated") {
        notEvaluatedExtendedEvaluationCount += 1;
      }
    });

    style.productFit.forEach((fit) => {
      productFitCount += 1;

      if (fit.level === "not-evaluated") {
        notEvaluatedProductFitCount += 1;
      }
    });
  });

  const updatedDates = styles.map(({ version }) => version.updatedAt).sort();

  return {
    recordCount: styles.length,
    contentStatuses: countValues(
      styles.map(({ review }) => review.contentStatus),
      CONTENT_STATUSES,
    ),
    reviewStatuses: countValues(
      styles.map(({ review }) => review.reviewStatus),
      REVIEW_STATUSES,
    ),
    schemaVersions: countVersions(styles.map(({ version }) => version.schemaVersion)),
    contentVersions: countVersions(styles.map(({ version }) => version.contentVersion)),
    earliestUpdatedAt: updatedDates[0] ?? null,
    latestUpdatedAt: updatedDates[updatedDates.length - 1] ?? null,
    coreEvaluationCount: styles.length * CORE_EVALUATION_CRITERIA.length,
    notEvaluatedCoreEvaluationCount,
    notApplicableCoreEvaluationCount,
    extendedEvaluationCount: styles.length * EXTENDED_EVALUATION_CRITERIA.length,
    notEvaluatedExtendedEvaluationCount,
    productFitCount,
    notEvaluatedProductFitCount,
  };
}
