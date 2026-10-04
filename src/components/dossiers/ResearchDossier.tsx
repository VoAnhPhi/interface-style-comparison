import { Component, lazy, Suspense, useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { Link } from "react-router";
import type { DesignStyle } from "../../data/designStyles";
import {
  CANONICAL_SCENARIOS,
  CLAIM_TYPE_LABELS,
  CLASSIFICATION_LABELS,
  COMPLEXITY_LEVEL_LABELS,
  CONTENT_STATUS_LABELS,
  CORE_EVALUATION_CRITERIA,
  CRITERION_LABELS,
  DIMENSION_LEVEL_LABELS,
  EVALUATION_LEVEL_LABELS,
  evolutionDataset,
  getClaimTypeAnchorId,
  getComplexityLevelAnchorId,
  getContentStatusAnchorId,
  getCriterionAnchorId,
  getEvaluationLevelAnchorId,
  getMovementsForStyle,
  getProductContextAnchorId,
  getProductFitLevelAnchorId,
  getResearchLayerAnchorId,
  getSourceTypeAnchorId,
  getVersionFieldAnchorId,
  MATURITY_LABELS,
  normalizedResearchStyles,
  PRODUCT_FIT_LEVEL_LABELS,
  PRODUCT_TYPE_LABELS,
  PRODUCTION_READINESS_LABELS,
  RELATIONSHIP_TYPE_LABELS,
  REVIEW_STATUS_LABELS,
  serializeCompareQuery,
  SOURCE_TYPE_LABELS,
  VISUAL_DNA_DIMENSIONS,
  VISUAL_DNA_LABELS,
  type ClaimType,
  type ComparisonContext,
  type CoreEvaluationCriterion,
  type ProductFit,
  type ProductFitLevel,
  type ResearchSource,
  type ResearchStyle,
  type ScenarioId,
  type SharedScenario,
} from "../../domain/research";
import { focusInPageTarget } from "../../routing/focusInPageTarget";
import {
  getCompareRoute,
  getEvolutionRoute,
  getMethodologyRoute,
  getStyleRoute,
} from "../../routing/routes";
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
import { FontAwesomeIcon } from "../icons/FontAwesomeIcon";
import { formatClassification, type DossierRenderer, type DossierTab } from "./types";

// The live specimen carries its own stylesheet; load it only when a dossier renders it.
const DashboardSpecimen = lazy(() =>
  import("../specimens/DashboardSpecimen").then((module) => ({ default: module.DashboardSpecimen })),
);

/** Renderer reference sections, named apart from the research sections of the same topic. */
const referenceSections: Array<{ id: DossierTab; label: string; navLabel: string }> = [
  { id: "overview", label: "Strengths and risks", navLabel: "Strengths" },
  { id: "tokens", label: "Tokens", navLabel: "Tokens" },
  { id: "patterns", label: "Anatomy and patterns", navLabel: "Anatomy" },
  { id: "examples", label: "Examples", navLabel: "Examples" },
];

/** The nine normalized research sections, in page order (ids are `normalized-<style>-<key>`). */
const researchSections = [
  { key: "overview", label: "Overview" },
  { key: "visual-dna", label: "Visual DNA" },
  { key: "implementation", label: "Implementation" },
  { key: "patterns", label: "Patterns" },
  { key: "same-context", label: "Specimens" },
  { key: "evaluation", label: "Evaluation" },
  { key: "product-fit", label: "Product fit" },
  { key: "related", label: "Related" },
  { key: "sources", label: "Sources" },
] as const;

type SectionLink = { id: string; label: string };

const researchStyleNames: ReadonlyMap<string, string> = new Map(
  normalizedResearchStyles.map(({ id, name }) => [id, name]),
);

function getSectionLinks(styleId: string, hasResearch: boolean): SectionLink[] {
  return [
    ...(hasResearch
      ? researchSections.map(({ key, label }) => ({ id: `normalized-${styleId}-${key}`, label }))
      : []),
    { id: `dossier-${styleId}-reference`, label: "Visual reference" },
    ...referenceSections.map(({ id, navLabel }) => ({ id: `dossier-${styleId}-${id}`, label: navLabel })),
  ];
}

const SCROLL_KEYS: ReadonlySet<string> = new Set(["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "]);

/** Height of everything pinned above a section: the sticky header (wide layouts) and the section nav. */
function getPinnedOffset() {
  return Array.from(document.querySelectorAll<HTMLElement>(".app-header, .dossier-tabs"))
    .filter((element) => getComputedStyle(element).position === "sticky")
    .reduce((total, element) => total + element.getBoundingClientRect().height, 0);
}

/**
 * In-page navigation for the dossier: every section, with the one in view
 * marked by aria-current. Links scroll in place and never write a fragment,
 * so back and forward keep the reading position. Focus follows to the
 * section's heading, as it would after a native fragment link.
 */
function DossierSectionNav({ links }: { links: SectionLink[] }) {
  const [activeId, setActiveId] = useState(links[0]?.id ?? "");
  const navRef = useRef<HTMLElement>(null);
  // A clicked section stays marked while the page scrolls to it, even where the
  // page ends before that section can reach the top.
  const clickedIdRef = useRef<string | null>(null);
  const releaseTimerRef = useRef(0);

  useEffect(() => {
    const sections = links
      .map(({ id }) => document.getElementById(id))
      .filter((element): element is HTMLElement => element !== null);

    if (sections.length === 0) return undefined;

    let frame = 0;
    const pick = () => {
      frame = 0;
      const band = getPinnedOffset() + 24;
      let current = sections[0];

      for (const section of sections) {
        if (section.getBoundingClientRect().top - band <= 0) current = section;
      }

      setActiveId(current.id);
    };
    const schedulePick = () => {
      if (frame === 0) frame = window.requestAnimationFrame(pick);
    };
    const handleScroll = () => {
      if (clickedIdRef.current === null) {
        schedulePick();
        return;
      }

      // Release the clicked section once its scroll has settled.
      window.clearTimeout(releaseTimerRef.current);
      releaseTimerRef.current = window.setTimeout(() => {
        clickedIdRef.current = null;
      }, 150);
    };
    // Wheel, touch, and scrolling keys take over from a scroll the nav started.
    const handleUserScroll = () => {
      if (clickedIdRef.current === null) return;
      clickedIdRef.current = null;
      schedulePick();
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (SCROLL_KEYS.has(event.key)) handleUserScroll();
    };

    pick();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", schedulePick);
    window.addEventListener("wheel", handleUserScroll, { passive: true });
    window.addEventListener("touchstart", handleUserScroll, { passive: true });
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(releaseTimerRef.current);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", schedulePick);
      window.removeEventListener("wheel", handleUserScroll);
      window.removeEventListener("touchstart", handleUserScroll);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [links]);

  // Keep the marked link visible inside the nav's own horizontal scroller. Only
  // the nav scrolls: the page position and the keyboard focus start stay put.
  useEffect(() => {
    const nav = navRef.current;
    const active = nav?.querySelector<HTMLElement>('[aria-current="true"]');
    if (!nav || !active) return;

    const edgeFade = 28;
    const navBox = nav.getBoundingClientRect();
    const linkBox = active.getBoundingClientRect();
    let delta = 0;

    if (linkBox.left < navBox.left + edgeFade) {
      delta = linkBox.left - navBox.left - edgeFade;
    } else if (linkBox.right > navBox.right - edgeFade) {
      delta = linkBox.right - navBox.right + edgeFade;
    }

    if (delta !== 0) {
      // Within the padding of either end, go all the way, so the first and last
      // links rest where they started instead of a few pixels short.
      const maxScroll = nav.scrollWidth - nav.clientWidth;
      const inset = parseFloat(getComputedStyle(nav).paddingLeft) || 0;
      let left = nav.scrollLeft + delta;
      if (left <= inset) left = 0;
      else if (left >= maxScroll - inset) left = maxScroll;

      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      nav.scrollTo({ behavior: reduceMotion ? "auto" : "smooth", left });
    }
  }, [activeId]);

  const handleClick = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    const target = document.getElementById(id);
    if (!target) return;

    event.preventDefault();
    clickedIdRef.current = id;
    // The settle timer starts with the first scroll event, which a busy browser can
    // deliver well after the click; this only covers a click that scrolls nowhere.
    window.clearTimeout(releaseTimerRef.current);
    releaseTimerRef.current = window.setTimeout(() => {
      clickedIdRef.current = null;
    }, 1000);

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({
      behavior: reduceMotion ? "auto" : "smooth",
      top: target.getBoundingClientRect().top + window.scrollY - getPinnedOffset() - 12,
    });
    focusInPageTarget(target);
    setActiveId(id);
  };

  return (
    <nav aria-label="Dossier sections" className="dossier-tabs" ref={navRef}>
      <ol>
        {links.map((link) => (
          <li key={link.id}>
            <a
              aria-current={activeId === link.id ? "true" : undefined}
              href={`#${link.id}`}
              onClick={(event) => handleClick(event, link.id)}
            >
              {link.label}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** A specimen that fails to load must not take the dossier down with it. */
class SpecimenBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;

    return (
      <div className="normalized-live-specimen-loading" role="status">
        The specimen could not load.{" "}
        <button className="normalized-inline-button" onClick={() => this.setState({ failed: false })} type="button">
          Try again
        </button>
      </div>
    );
  }
}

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

function formatResearchLabel(value: string) {
  return value
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function getCompareHref(styleIds: readonly string[], context: ComparisonContext = "general") {
  return getCompareRoute(serializeCompareQuery({ styles: styleIds, context }));
}

function MethodologyLink({ anchorId, children }: { anchorId: string; children: ReactNode }) {
  return (
    <Link className="normalized-method-link" to={getMethodologyRoute(anchorId)}>
      {children}
    </Link>
  );
}

function ClaimTypeLink({ claimType }: { claimType: ClaimType }) {
  return (
    <Link className="normalized-method-link" to={getMethodologyRoute(getClaimTypeAnchorId(claimType))}>
      {CLAIM_TYPE_LABELS[claimType]}
    </Link>
  );
}

function isDefined<Value>(value: Value | undefined): value is Value {
  return value !== undefined;
}

function getCanonicalScenarios(researchStyle: ResearchStyle): SharedScenario[] {
  return researchStyle.scenarioIds
    .map((scenarioId: ScenarioId) => CANONICAL_SCENARIOS.find(({ id }) => id === scenarioId))
    .filter(isDefined);
}

function ResearchStatus({ researchStyle }: { researchStyle: ResearchStyle }) {
  return (
    <div className="normalized-status-list" aria-label="Research record status">
      <span>{MATURITY_LABELS[researchStyle.maturity]}</span>
      <span>{PRODUCTION_READINESS_LABELS[researchStyle.productionReadiness]}</span>
      <span>{researchStyle.eras.join(" / ")}</span>
      <Link to={getMethodologyRoute(getContentStatusAnchorId(researchStyle.review.contentStatus))}>
        {CONTENT_STATUS_LABELS[researchStyle.review.contentStatus]}
      </Link>
    </div>
  );
}

function ClaimNote({ claimId, researchStyle }: { claimId: string; researchStyle: ResearchStyle }) {
  const claim = researchStyle.claims.find(({ id }) => id === claimId);

  if (!claim) return null;

  return (
    <small className="normalized-claim-note">
      Claim type: <ClaimTypeLink claimType={claim.claimType} />
    </small>
  );
}

function NormalizedOverview({ researchStyle }: { researchStyle: ResearchStyle }) {
  return (
    <div className="normalized-overview-grid">
      <article className="normalized-card normalized-card-featured">
        <span className="normalized-card-kicker">Definition</span>
        <p>{researchStyle.definition.text}</p>
        <ClaimNote claimId={researchStyle.definition.claimId} researchStyle={researchStyle} />
      </article>
      <article className="normalized-card">
        <span className="normalized-card-kicker">Core philosophy</span>
        <ul className="normalized-list">
          {researchStyle.principles.map((principle) => (
            <li key={principle.id}>{principle.text}</li>
          ))}
        </ul>
      </article>
      <article className="normalized-card">
        <span className="normalized-card-kicker">What makes it distinct</span>
        <ul className="normalized-list">
          {researchStyle.distinguishingSignals.map((signal) => (
            <li key={signal.id}>{signal.text}</li>
          ))}
        </ul>
      </article>
      <article className="normalized-card normalized-card-status">
        <span className="normalized-card-kicker">Research status</span>
        <ResearchStatus researchStyle={researchStyle} />
        <small>
          <MethodologyLink anchorId={getVersionFieldAnchorId("updatedAt")}>Updated</MethodologyLink>{" "}
          {researchStyle.version.updatedAt}
        </small>
      </article>
    </div>
  );
}

function NormalizedVisualDNA({ researchStyle }: { researchStyle: ResearchStyle }) {
  return (
    <div className="normalized-dna-grid">
      {VISUAL_DNA_DIMENSIONS.map((dimension) => {
        const signal = researchStyle.visualDNA[dimension];

        return (
          <article className="normalized-dna-card" key={dimension}>
            <div className="normalized-dna-heading">
              <span>{VISUAL_DNA_LABELS[dimension]}</span>
              <strong>{DIMENSION_LEVEL_LABELS[signal.level]}</strong>
            </div>
            <p>{signal.reason}</p>
            <ClaimNote claimId={signal.claimId} researchStyle={researchStyle} />
          </article>
        );
      })}
    </div>
  );
}

function NormalizedImplementation({ researchStyle, style }: { researchStyle: ResearchStyle; style: DesignStyle }) {
  const tokens = [
    ["Color", style.colorTokens?.map(({ value }) => value).join(" / ") || style.tokenRecipe.colors.join(" / ")],
    ["Typography", style.tokenRecipe.typography],
    ["Surface", "Defined by the local renderer surface"],
    ["Radius", style.tokenRecipe.radius],
    ["Border", style.tokenRecipe.border],
    ["Shadow", style.tokenRecipe.shadow],
    ["Spacing", style.tokenRecipe.spacing],
    ["Motion", style.tokenRecipe.motion],
  ];

  return (
    <div className="normalized-implementation-grid">
      <article className="normalized-card normalized-implementation-note">
        <span className="normalized-card-kicker">Research → engineering</span>
        <p>
          This is the current local visual specimen for the normalized record. Its tokens and renderer show one{" "}
          <MethodologyLink anchorId={getResearchLayerAnchorId("demo-implementation")}>demo implementation</MethodologyLink>{" "}
          of the direction; they are not an official definition of the style.
        </p>
        <div className="normalized-implementation-meta">
          <span>Renderer: {researchStyle.legacyRenderer.rendererId}</span>
          <span>Classification: {formatResearchLabel(researchStyle.legacyRenderer.classification)}</span>
        </div>
      </article>
      <article className="normalized-card">
        <span className="normalized-card-kicker">Representative token recipe</span>
        <dl className="normalized-token-list">
          {tokens.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{withBreakOpportunities(value)}</dd>
            </div>
          ))}
        </dl>
      </article>
    </div>
  );
}

function NormalizedPatterns({ researchStyle, style }: { researchStyle: ResearchStyle; style: DesignStyle }) {
  return (
    <div className="normalized-pattern-grid">
      <article className="normalized-card">
        <span className="normalized-card-kicker">Principles in practice</span>
        <ol className="normalized-list normalized-list-numbered">
          {researchStyle.principles.map((principle) => (
            <li key={principle.id}>{principle.text}</li>
          ))}
        </ol>
      </article>
      <article className="normalized-card">
        <span className="normalized-card-kicker">Pattern signals</span>
        <ul className="normalized-list">
          {style.commonPatterns.map((pattern) => (
            <li key={pattern}>{pattern}</li>
          ))}
        </ul>
        <small>These patterns remain implementation observations during incremental migration.</small>
      </article>
    </div>
  );
}

function NormalizedDetailList({ label, values }: { label: string; values: readonly string[] }) {
  if (values.length === 0) return null;

  return (
    <div className="normalized-detail-list">
      <strong>{label}</strong>
      <ul className="normalized-list">
        {values.map((value) => <li key={value}>{value}</li>)}
      </ul>
    </div>
  );
}

function NormalizedEvidenceTrail({
  claimType,
  evidence,
  sources,
}: {
  claimType: ClaimType;
  evidence: readonly string[];
  sources: readonly ResearchSource[];
}) {
  const evidenceTitles = evidence.map((sourceId) => {
    const source = sources.find(({ id }) => id === sourceId);

    if (!source) return sourceId;
    return source.publisher ? `${source.publisher}: ${source.title}` : source.title;
  });

  return (
    <div className="normalized-evidence-trail">
      <span>Claim type: <ClaimTypeLink claimType={claimType} /></span>
      <span>{evidenceTitles.length > 0 ? `Evidence: ${evidenceTitles.join("; ")}` : "Evidence: not recorded"}</span>
    </div>
  );
}

function NormalizedEvaluationCard({
  criterion,
  evaluation,
  sources,
}: {
  criterion: CoreEvaluationCriterion;
  evaluation: ResearchStyle["evaluations"][CoreEvaluationCriterion];
  sources: readonly ResearchSource[];
}) {
  const isNotEvaluated = evaluation.level === "not-evaluated";

  return (
    <article className={`normalized-card normalized-evaluation-card${isNotEvaluated ? " is-not-evaluated" : ""}`}>
      <div className="normalized-dna-heading">
        <Link className="normalized-method-link" to={getMethodologyRoute(getCriterionAnchorId(criterion))}>
          {CRITERION_LABELS[criterion]}
        </Link>
        <strong>
          <MethodologyLink
            anchorId={evaluation.criterion === "implementation-complexity"
              ? getComplexityLevelAnchorId(evaluation.level)
              : getEvaluationLevelAnchorId(evaluation.level)}
          >
            {evaluation.criterion === "implementation-complexity"
              ? COMPLEXITY_LEVEL_LABELS[evaluation.level]
              : EVALUATION_LEVEL_LABELS[evaluation.level]}
          </MethodologyLink>
        </strong>
      </div>
      <p>{evaluation.reason}</p>
      <NormalizedDetailList label="Strengths" values={evaluation.strengths} />
      <NormalizedDetailList label="Risks" values={evaluation.risks} />
      <NormalizedDetailList label="Conditions" values={evaluation.conditions} />
      <NormalizedEvidenceTrail claimType={evaluation.claimType} evidence={evaluation.evidence} sources={sources} />
    </article>
  );
}

function NormalizedEvaluation({ researchStyle }: { researchStyle: ResearchStyle }) {
  return (
    <div className="normalized-evaluation-grid">
      {CORE_EVALUATION_CRITERIA.map((criterion) => (
        <NormalizedEvaluationCard
          criterion={criterion}
          evaluation={researchStyle.evaluations[criterion]}
          key={criterion}
          sources={researchStyle.sources}
        />
      ))}
    </div>
  );
}

function NormalizedProductFitCard({
  fit,
  researchStyle,
}: {
  fit: ProductFit;
  researchStyle: ResearchStyle;
}) {
  const isNotEvaluated = fit.level === "not-evaluated";

  return (
    <article className={`normalized-card normalized-fit-card${isNotEvaluated ? " is-not-evaluated" : ""}`}>
      <div className="normalized-dna-heading">
        <MethodologyLink anchorId={getProductContextAnchorId(fit.productType)}>
          {PRODUCT_TYPE_LABELS[fit.productType]}
        </MethodologyLink>
        <strong>
          <MethodologyLink anchorId={getProductFitLevelAnchorId(fit.level)}>
            {PRODUCT_FIT_LEVEL_LABELS[fit.level]}
          </MethodologyLink>
        </strong>
      </div>
      <p>{fit.reason}</p>
      <NormalizedDetailList label="Strengths" values={fit.strengths} />
      <NormalizedDetailList label="Risks" values={fit.risks} />
      <NormalizedDetailList label="Conditions" values={fit.conditions} />
      <NormalizedEvidenceTrail claimType={fit.claimType} evidence={fit.evidence} sources={researchStyle.sources} />
      {isNotEvaluated ? null : (
        <Link className="normalized-related-cta" to={getCompareHref([researchStyle.id], fit.productType)}>
          Compare in this context <span aria-hidden="true">→</span>
        </Link>
      )}
    </article>
  );
}

function NormalizedProductFit({ researchStyle }: { researchStyle: ResearchStyle }) {
  return (
    <>
      <p className="normalized-section-note">
        Fit is contextual: these records explain conditions and evidence rather than declaring a universal winner.
      </p>
      <div className="normalized-product-fit-grid">
        {researchStyle.productFit.map((fit) => (
          <NormalizedProductFitCard fit={fit} key={fit.productType} researchStyle={researchStyle} />
        ))}
      </div>
    </>
  );
}

function NormalizedRelationships({ researchStyle }: { researchStyle: ResearchStyle }) {
  const relationships = researchStyle.relationships.filter(
    ({ sourceStyleId }) => sourceStyleId === researchStyle.id,
  );

  if (relationships.length === 0) {
    return (
      <article className="normalized-card normalized-empty-card">
        <span className="normalized-card-kicker">Relationship coverage</span>
        <p>No reviewed related direction is recorded for this style yet.</p>
        <small>Future relationship records will add evidence-backed dossier links here.</small>
      </article>
    );
  }

  return (
    <div className="normalized-related-grid">
      {relationships.map((relationship) => {
        const target = normalizedResearchStyles.find(({ id }) => id === relationship.targetStyleId);
        if (!target) return null;

        return (
          <article className="normalized-card normalized-related-card" key={relationship.id}>
            <div className="normalized-dna-heading">
              <span>{RELATIONSHIP_TYPE_LABELS[relationship.type]}</span>
              <strong>{target.name}</strong>
            </div>
            <p>{relationship.explanation}</p>
            <NormalizedEvidenceTrail
              claimType={relationship.claimType}
              evidence={relationship.sourceIds}
              sources={researchStyle.sources}
            />
            <div className="normalized-related-actions">
              <Link className="normalized-related-cta" to={getStyleRoute(target.slug)}>
                Open {target.name} dossier <span aria-hidden="true">→</span>
              </Link>
              <Link className="normalized-related-cta" to={getCompareHref([researchStyle.id, target.id])}>
                Compare side by side <span aria-hidden="true">→</span>
              </Link>
            </div>
          </article>
        );
      })}
    </div>
  );
}

function NormalizedSourceCard({
  source,
  claims,
  relationships,
}: {
  source: ResearchSource;
  claims: ResearchStyle["claims"];
  relationships: ResearchStyle["relationships"];
}) {
  const sourceClaims = claims.filter(({ sourceIds }) => sourceIds.includes(source.id));
  const sourceRelationships = relationships.filter(({ sourceIds }) => sourceIds.includes(source.id));

  return (
    <article className="normalized-card normalized-source-card">
      <div className="normalized-source-heading">
        <div>
          <Link className="normalized-card-kicker normalized-method-link" to={getMethodologyRoute(getSourceTypeAnchorId(source.type))}>
            {SOURCE_TYPE_LABELS[source.type]}
          </Link>
          <h4>{source.title}</h4>
        </div>
        <span className="normalized-source-review">{REVIEW_STATUS_LABELS[source.review.reviewStatus]}</span>
      </div>
      <div className="normalized-source-meta">
        {source.publisher ? <span>{source.publisher}</span> : null}
        {source.retrievedAt ? <span>Retrieved {source.retrievedAt}</span> : null}
        {source.url ? (
          <a
            aria-label={`View source: ${source.title} (opens in a new tab)`}
            className="normalized-source-link"
            href={source.url}
            rel="noreferrer"
            target="_blank"
          >
            View source
            <FontAwesomeIcon name="arrow-up-right-from-square" size={11} />
          </a>
        ) : null}
        {source.localReference ? <code>{withBreakOpportunities(source.localReference)}</code> : null}
      </div>
      {source.notes ? <p>{source.notes}</p> : null}
      <NormalizedDetailList label="Limitations" values={source.limitations} />
      {sourceClaims.length > 0 ? (
        <div className="normalized-source-claims">
          <strong>Claims using this source</strong>
          <ul className="normalized-list">
            {sourceClaims.map((claim) => <li key={claim.id}>{claim.statement}</li>)}
          </ul>
        </div>
      ) : null}
      {sourceRelationships.length > 0 ? (
        <div className="normalized-source-claims">
          <strong>Relationships using this source</strong>
          <ul className="normalized-list">
            {sourceRelationships.map((relationship) => (
              <li key={relationship.id}>
                {RELATIONSHIP_TYPE_LABELS[relationship.type]}{" "}
                {researchStyleNames.get(relationship.targetStyleId) ?? relationship.targetStyleId}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </article>
  );
}

function NormalizedSources({ researchStyle }: { researchStyle: ResearchStyle }) {
  return (
    <>
      <p className="normalized-section-note">
        Sources show where the current record comes from and where its limits are. Claim text is kept alongside provenance
        so project observation and interpretation are not mistaken for universal history.
      </p>
      <div className="normalized-sources-grid">
        {researchStyle.sources.map((source) => (
          <NormalizedSourceCard
            claims={researchStyle.claims}
            key={source.id}
            relationships={researchStyle.relationships}
            source={source}
          />
        ))}
      </div>
    </>
  );
}

function NormalizedScenario({ scenario }: { scenario: SharedScenario }) {
  return (
    <article className="normalized-scenario-card">
      <div className="normalized-scenario-heading">
        <div>
          <span className="normalized-card-kicker">Shared scenario</span>
          <h4>{scenario.name}</h4>
        </div>
        <code>{scenario.id}</code>
      </div>
      <p className="normalized-scenario-goal">Goal: {scenario.userGoal}</p>
      <div className="normalized-scenario-columns">
        <div>
          <span className="normalized-card-kicker">Same content</span>
          <ul className="normalized-list">
            {scenario.content.map((item) => (
              <li key={item.id}><strong>{item.label}</strong> {item.value}</li>
            ))}
          </ul>
        </div>
        <div>
          <span className="normalized-card-kicker">Required actions</span>
          <ul className="normalized-list">
            {scenario.requiredActions.map((action) => <li key={action}>{action}</li>)}
          </ul>
        </div>
        <div>
          <span className="normalized-card-kicker">Task flow</span>
          <ol className="normalized-list normalized-list-numbered">
            {scenario.taskFlow.map((step) => <li key={step}>{step}</li>)}
          </ol>
        </div>
      </div>
      <div className="normalized-scenario-structure">
        <span>Information structure: {scenario.informationStructure.join(" → ")}</span>
        <span>Semantics: {scenario.semanticStructure.join(" · ")}</span>
      </div>
    </article>
  );
}

function NormalizedDossierSections({ researchStyle, style }: { researchStyle: ResearchStyle; style: DesignStyle }) {
  const scenarios = getCanonicalScenarios(researchStyle);

  return (
    <div className="normalized-dossier" aria-label="Normalized research dossier">
      <div className="normalized-dossier-intro">
        <div>
          <span className="normalized-card-kicker">Spec 3 normalized record</span>
          <h2>Research contract</h2>
        </div>
        <p>Research facts stay separate from the visual renderer so the same direction can be compared fairly.</p>
      </div>

      <section className="normalized-section" id={`normalized-${style.id}-overview`} aria-labelledby={`normalized-${style.id}-overview-title`}>
        <div className="normalized-section-heading">
          <div>
            <span className="normalized-section-index">01</span>
            <h3 id={`normalized-${style.id}-overview-title`}>Overview</h3>
          </div>
          <span>What it is and what distinguishes it</span>
        </div>
        <NormalizedOverview researchStyle={researchStyle} />
      </section>

      <section className="normalized-section" id={`normalized-${style.id}-visual-dna`} aria-labelledby={`normalized-${style.id}-visual-dna-title`}>
        <div className="normalized-section-heading">
          <div>
            <span className="normalized-section-index">02</span>
            <h3 id={`normalized-${style.id}-visual-dna-title`}>Visual DNA</h3>
          </div>
          <span>Qualitative dimensions for comparison</span>
        </div>
        <NormalizedVisualDNA researchStyle={researchStyle} />
      </section>

      <section className="normalized-section" id={`normalized-${style.id}-implementation`} aria-labelledby={`normalized-${style.id}-implementation-title`}>
        <div className="normalized-section-heading">
          <div>
            <span className="normalized-section-index">03</span>
            <h3 id={`normalized-${style.id}-implementation-title`}>Reference implementation</h3>
          </div>
          <span>One local translation, not a universal definition</span>
        </div>
        <NormalizedImplementation researchStyle={researchStyle} style={style} />
      </section>

      <section className="normalized-section" id={`normalized-${style.id}-patterns`} aria-labelledby={`normalized-${style.id}-patterns-title`}>
        <div className="normalized-section-heading">
          <div>
            <span className="normalized-section-index">04</span>
            <h3 id={`normalized-${style.id}-patterns-title`}>Patterns</h3>
          </div>
          <span>Principles translated into reusable UI signals</span>
        </div>
        <NormalizedPatterns researchStyle={researchStyle} style={style} />
      </section>

      <section className="normalized-section" id={`normalized-${style.id}-same-context`} aria-labelledby={`normalized-${style.id}-same-context-title`}>
        <div className="normalized-section-heading">
          <div>
            <span className="normalized-section-index">05</span>
            <h3 id={`normalized-${style.id}-same-context-title`}>Same-context specimens</h3>
          </div>
          <span>Shared content, hierarchy, goal, and task flow</span>
        </div>
        <div className="normalized-scenario-grid">
          {scenarios.map((scenario) => <NormalizedScenario key={scenario.id} scenario={scenario} />)}
        </div>
        <figure className="normalized-live-specimen">
          <figcaption>
            <span className="normalized-card-kicker">Live specimen</span>
            <span>The dashboard scenario rendered in {researchStyle.name}. Compare uses the same content for every direction.</span>
          </figcaption>
          <SpecimenBoundary>
            <Suspense fallback={<div className="normalized-live-specimen-loading" role="status">Loading specimen...</div>}>
              <DashboardSpecimen
                headingLevel={4}
                label={`${researchStyle.name} dashboard specimen`}
                styleId={researchStyle.id}
              />
            </Suspense>
          </SpecimenBoundary>
        </figure>
        <Link className="normalized-related-cta normalized-section-cta" to={getCompareHref([researchStyle.id])}>
          See the dashboard scenario rendered next to other directions in Compare <span aria-hidden="true">→</span>
        </Link>
      </section>

      <section className="normalized-section" id={`normalized-${style.id}-evaluation`} aria-labelledby={`normalized-${style.id}-evaluation-title`}>
        <div className="normalized-section-heading">
          <div>
            <span className="normalized-section-index">06</span>
            <h3 id={`normalized-${style.id}-evaluation-title`}>Evaluation</h3>
          </div>
          <span>Six criteria with reasons, conditions, and evidence</span>
        </div>
        <NormalizedEvaluation researchStyle={researchStyle} />
      </section>

      <section className="normalized-section" id={`normalized-${style.id}-product-fit`} aria-labelledby={`normalized-${style.id}-product-fit-title`}>
        <div className="normalized-section-heading">
          <div>
            <span className="normalized-section-index">07</span>
            <h3 id={`normalized-${style.id}-product-fit-title`}>Product fit</h3>
          </div>
          <span>Context-specific guidance, not a universal score</span>
        </div>
        <NormalizedProductFit researchStyle={researchStyle} />
      </section>

      <section className="normalized-section" id={`normalized-${style.id}-related`} aria-labelledby={`normalized-${style.id}-related-title`}>
        <div className="normalized-section-heading">
          <div>
            <span className="normalized-section-index">08</span>
            <h3 id={`normalized-${style.id}-related-title`}>Related directions</h3>
          </div>
          <span>Evidence-backed relationships and dossier CTAs</span>
        </div>
        <NormalizedRelationships researchStyle={researchStyle} />
      </section>

      <section className="normalized-section" id={`normalized-${style.id}-sources`} aria-labelledby={`normalized-${style.id}-sources-title`}>
        <div className="normalized-section-heading">
          <div>
            <span className="normalized-section-index">09</span>
            <h3 id={`normalized-${style.id}-sources-title`}>Sources</h3>
          </div>
          <span>Provenance, review status, claims, and limitations</span>
        </div>
        <NormalizedSources researchStyle={researchStyle} />
      </section>
    </div>
  );
}

const bestFitLevels = new Set<ProductFitLevel>(["excellent", "high"]);
const selectiveFitLevels = new Set<ProductFitLevel>(["use-selectively"]);
const avoidFitLevels = new Set<ProductFitLevel>(["not-recommended", "low"]);

function listFitContexts(researchStyle: ResearchStyle, levels: ReadonlySet<ProductFitLevel>, limit: number) {
  const names = researchStyle.productFit
    .filter(({ level }) => levels.has(level))
    .slice(0, limit)
    .map(({ productType }) => PRODUCT_TYPE_LABELS[productType]);

  if (names.length === 0) return null;

  return names.map((name, index) => (
    <span key={name}>
      {keepHyphenatedWordsWhole(name)}
      {index < names.length - 1 ? ", " : ""}
    </span>
  ));
}

/** A name such as "E-commerce" never breaks at its hyphen; names still wrap between words. */
function keepHyphenatedWordsWhole(name: string) {
  return name.split(/(\s+)/).map((part, index) =>
    part.includes("-") ? <span className="nowrap" key={index}>{part}</span> : part,
  );
}

/** Allows a line break after "/" and "," so token values and paths never break inside a word. */
function withBreakOpportunities(value: string) {
  return value.split(/(?<=[/,])/).map((part, index) => (
    <span key={index}>
      {part}
      <wbr />
    </span>
  ));
}

function QuickFacts({ researchStyle, style }: { researchStyle?: ResearchStyle; style: DesignStyle }) {
  const isEvaluated = researchStyle?.productFit.some(({ level }) => level !== "not-evaluated") ?? false;
  const fitFact = (levels: ReadonlySet<ProductFitLevel>, emptyText: string): ReactNode => {
    if (!researchStyle || !isEvaluated) return "Not evaluated yet";
    return listFitContexts(researchStyle, levels, 3) ?? emptyText;
  };
  const classification = researchStyle
    ? researchStyle.classifications.map((value) => CLASSIFICATION_LABELS[value]).join(", ")
    : formatClassification(style);

  return (
    <div className="quick-facts">
      <article className="quick-facts-note">
        <span>Research note</span>
        <p>{style.summary}</p>
      </article>
      <article>
        <span>Best for</span>
        <p>{fitFact(bestFitLevels, "No high-fit context; use as an accent")}</p>
      </article>
      <article>
        <span>Use selectively for</span>
        <p>{fitFact(selectiveFitLevels, "No selective-use context recorded")}</p>
      </article>
      <article>
        <span>Avoid as the full system for</span>
        <p>{fitFact(avoidFitLevels, "No low-fit context recorded")}</p>
      </article>
      <article>
        <span>Classification</span>
        <p>{classification}</p>
      </article>
    </div>
  );
}

function OverviewTab({ style }: { style: DesignStyle }) {
  return (
    <div className="dossier-grid">
      <section className="read-block">
        <h3>Why it works</h3>
        <ul>
          {style.strengths.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>
      <section className="read-block">
        <h3>Risks</h3>
        <ul>
          {[...style.weaknesses, ...style.accessibilityRisks.slice(0, 1)].map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>
      <section className="read-block wide">
        <h3>Use cases</h3>
        <div className="tag-cloud">
          {style.useCases.map((item) => (
            <span key={item}>{item}</span>
          ))}
        </div>
      </section>
      {style.distinguishingSignals?.length ? (
        <section className="read-block wide">
          <h3>What makes it different</h3>
          <ul>
            {style.distinguishingSignals.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}

function TokensTab({ style }: { style: DesignStyle }) {
  const tokenRows = [
    { label: "Typography", description: style.tokenRecipe.typography, applied: style.visualRuleUsage?.typography },
    { label: "Radius", description: style.tokenRecipe.radius, applied: style.visualRuleUsage?.radius },
    { label: "Shadow", description: style.tokenRecipe.shadow, applied: style.visualRuleUsage?.shadow },
    { label: "Border", description: style.tokenRecipe.border, applied: style.visualRuleUsage?.border },
    { label: "Spacing", description: style.tokenRecipe.spacing, applied: style.visualRuleUsage?.spacing },
    { label: "Density", description: style.tokenRecipe.density, applied: style.visualRuleUsage?.density },
    { label: "Motion", description: style.tokenRecipe.motion, applied: style.visualRuleUsage?.motion },
  ];

  return (
    <div className="tokens-view">
      <section className="token-group">
        <h3>Color roles</h3>
        {style.colorTokens?.length ? (
          <div aria-label="Color roles" className="color-token-list" role="region" tabIndex={0}>
            {style.colorTokens.map((token) => (
              <article className="color-token-item" key={token.name}>
                <span aria-hidden="true" className="color-token-swatch" style={{ background: token.value }} />
                <div className="color-token-copy">
                  <div>
                    <strong>{token.name}</strong>
                    <code>{token.value}</code>
                  </div>
                  <p>{token.description}</p>
                  <small>Used in: {token.usage}</small>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="swatch-row">
            {style.tokenRecipe.colors.map((color) => (
              <span key={color} style={{ background: color }} title={color} />
            ))}
          </div>
        )}
      </section>

      <section className="token-group">
        <h3>Visual rules</h3>
        <dl className={`token-list ${style.visualRuleUsage ? "has-applied-values" : ""}`}>
          {tokenRows.map((row) => (
            <div key={row.label}>
              <dt>{row.label}</dt>
              <dd>{row.description}</dd>
              {row.applied ? (
                <dd className="token-applied-value">
                  <span>Used here</span>
                  <strong>{row.applied}</strong>
                </dd>
              ) : null}
            </div>
          ))}
        </dl>
      </section>

      {style.dossierUsage?.length ? (
        <section className="token-group">
          <h3>Used in this dossier</h3>
          <div className="token-usage-list">
            {style.dossierUsage.map((item) => (
              <article key={item.label}>
                <strong>{item.label}</strong>
                <p>{item.detail}</p>
              </article>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}

function PatternsTab({ style }: { style: DesignStyle }) {
  return (
    <div className="patterns-view">
      <section>
        <h3>Common patterns</h3>
        <ol>
          {style.commonPatterns.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ol>
      </section>
      <section>
        <h3>Style anatomy</h3>
        <ol>
          {style.characteristics.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ol>
      </section>
    </div>
  );
}

function ExamplesTab({ style }: { style: DesignStyle }) {
  const exampleGroups = [
    ["Real-world references", style.realWorldExamples],
    ["Component examples", style.componentExamples],
    ["Layout examples", style.layoutExamples],
  ] as const;

  return (
    <div className="examples-view">
      {exampleGroups.map(([title, examples]) => (
        <section key={title}>
          <h3>{title}</h3>
          <div className="example-list">
            {examples.map((example) => (
              <article key={example.label}>
                <strong>{example.label}</strong>
                <p>{example.detail}</p>
              </article>
            ))}
          </div>
        </section>
      ))}

      <section className="example-guidance">
        <div>
          <h3>Do</h3>
          <ul>
            {style.doDont.do.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <div>
          <h3>Don't</h3>
          <ul>
            {style.doDont.dont.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </section>

      <section>
        <h3>Implementation notes</h3>
        <ul className="implementation-list">
          {style.implementationNotes.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function TabContent({ className = "", style }: { className?: string; style: DesignStyle }) {
  const sectionContent: Record<DossierTab, ReactNode> = {
    overview: <OverviewTab style={style} />,
    tokens: <TokensTab style={style} />,
    patterns: <PatternsTab style={style} />,
    examples: <ExamplesTab style={style} />,
  };

  return (
    <div className={`dossier-content dossier-content-stacked ${className}`}>
      {referenceSections.map((section) => (
        <section className={`dossier-section dossier-section-${section.id}`} id={`dossier-${style.id}-${section.id}`} key={section.id}>
          <h3 className="dossier-section-title">{section.label}</h3>
          {sectionContent[section.id]}
        </section>
      ))}
    </div>
  );
}

export function ResearchDossier({ style }: { style: DesignStyle }) {
  const researchStyle = normalizedResearchStyles.find(({ id }) => id === style.id);
  const [historicalMovement] = getMovementsForStyle(evolutionDataset, style.id);
  const [sectionLinks] = useState(() => getSectionLinks(style.id, Boolean(researchStyle)));
  const renderTab = (className?: string) => <TabContent className={className} style={style} />;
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
            <Link className="dossier-action is-primary" to={getCompareHref([style.id])}>
              Start a comparison
            </Link>
            <Link className="dossier-action" to={getEvolutionRoute(historicalMovement?.id)}>
              {historicalMovement ? "Historical context" : "Visual history"}
            </Link>
          </div>
        </div>
      </div>

      <QuickFacts researchStyle={researchStyle} style={style} />

      <DossierSectionNav links={sectionLinks} />

      {researchStyle ? <NormalizedDossierSections researchStyle={researchStyle} style={style} /> : null}

      <div className="normalized-dossier-intro dossier-reference-intro" id={`dossier-${style.id}-reference`}>
        <div>
          <span className="normalized-card-kicker">Implementation reference</span>
          <h2>Visual reference</h2>
        </div>
        <p>
          A local scene built for this project. It demonstrates {style.name}; it does not define the style.
        </p>
      </div>

      <Renderer renderTab={renderTab} style={style} />
    </section>
  );
}
