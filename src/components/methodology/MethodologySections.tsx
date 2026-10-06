import type { ReactNode } from "react";
import { Link } from "react-router";
import {
  CANONICAL_SCENARIOS,
  METHODOLOGY_CLAIM_TYPE_NOTE,
  METHODOLOGY_CLAIM_TYPES,
  METHODOLOGY_COMPARISON_RULES,
  METHODOLOGY_COMPLEXITY_LEVELS,
  METHODOLOGY_COMPLEXITY_NOTE,
  METHODOLOGY_COMPLEXITY_SCALE_ID,
  METHODOLOGY_CONTENT_STATUSES,
  METHODOLOGY_CONTEXT_DOMAINS,
  METHODOLOGY_CONTEXT_NOTES,
  METHODOLOGY_CRITERIA,
  METHODOLOGY_EVALUATION_LEVELS,
  METHODOLOGY_EVALUATION_RULES,
  METHODOLOGY_EVIDENCE_STRENGTHS,
  METHODOLOGY_LAYER_RULE,
  METHODOLOGY_LIMITATIONS,
  METHODOLOGY_PRODUCT_CONTEXTS,
  METHODOLOGY_PRODUCT_FIT_LEVELS,
  METHODOLOGY_PRODUCT_FIT_RULES,
  METHODOLOGY_RESEARCH_LAYERS,
  METHODOLOGY_REVIEW_STATUSES,
  METHODOLOGY_SECTIONS,
  METHODOLOGY_SECTION_IDS,
  METHODOLOGY_SOURCE_RULES,
  METHODOLOGY_SOURCE_TYPES,
  METHODOLOGY_SPECIMEN_RULES,
  METHODOLOGY_VERSION,
  METHODOLOGY_VERSIONING_NOTES,
  METHODOLOGY_VERSION_FIELDS,
  METHODOLOGY_WORKFLOW_STEPS,
  SCENARIO_IDS,
  getClaimTypeAnchorId,
  getResearchLayerAnchorId,
  type MethodologyResearchLayer,
  type MethodologySectionId,
} from "../../domain/research";
import { APP_ROUTES, getCompareRoute, getEvolutionRoute } from "../../routing/routes";
import { FontAwesomeIcon, type FontAwesomeIconName } from "../icons/FontAwesomeIcon";
import { Disclosure } from "../research/Disclosure";
import { getMemoryKey, IN_PAGE_TARGET_PROPS, SECTION_ATTRIBUTE } from "./methodologyNavigation";
import {
  BulletList,
  InlineText,
  LinkedTag,
  MethodologyTag,
  RuleList,
  TermItem,
  TermList,
  TermValues,
} from "./MethodologyTerms";
import { formatSectionIndex, useAnchorTarget } from "./methodologyTarget";

function SectionFrame({ id, children }: { id: MethodologySectionId; children: ReactNode }) {
  const index = METHODOLOGY_SECTIONS.findIndex((section) => section.id === id);
  const section = METHODOLOGY_SECTIONS[index];
  const { anchorProps } = useAnchorTarget(id);
  const titleId = `${id}-title`;

  return (
    <section
      aria-labelledby={titleId}
      className="methodology-section"
      {...{ [SECTION_ATTRIBUTE]: "" }}
      {...anchorProps}
    >
      <header className="methodology-section-header">
        <span aria-hidden="true" className="methodology-section-index">
          {formatSectionIndex(index)}
        </span>
        <h2 id={titleId}>{section.title}</h2>
        <p className="methodology-section-summary">{section.summary}</p>
      </header>
      {children}
    </section>
  );
}

function SubHeading({ children }: { children: ReactNode }) {
  return <h3 className="methodology-subheading">{children}</h3>;
}

function SectionLinks({ children }: { children: ReactNode }) {
  return <p className="methodology-section-links">{children}</p>;
}

function RouteLink({ to, icon, children }: { to: string; icon: FontAwesomeIconName; children: ReactNode }) {
  return (
    <Link className="methodology-route-link" to={to}>
      <FontAwesomeIcon name={icon} size={14} />
      <span>{children}</span>
      <FontAwesomeIcon name="arrow-right" size={12} />
    </Link>
  );
}

function Callout({ icon, children }: { icon: FontAwesomeIconName; children: ReactNode }) {
  return (
    <p className="methodology-callout">
      <FontAwesomeIcon name={icon} size={16} />
      <span>{children}</span>
    </p>
  );
}

/** A section's supporting prose (rules, notes, examples), collapsed under its definitions. */
function SectionMore({ id, summary, children }: { id: string; summary: ReactNode; children: ReactNode }) {
  return (
    <Disclosure className="methodology-more" memoryKey={getMemoryKey(id)} summary={summary}>
      {children}
    </Disclosure>
  );
}

const claimTypeLabels = new Map(METHODOLOGY_CLAIM_TYPES.map(({ value, label }) => [value, label]));
const layerLabels = new Map(METHODOLOGY_RESEARCH_LAYERS.map(({ id, label }) => [id, label]));

function WorkflowSection() {
  return (
    <SectionFrame id={METHODOLOGY_SECTION_IDS.workflow}>
      <ol className="methodology-steps" role="list">
        {METHODOLOGY_WORKFLOW_STEPS.map((step, index) => (
          <li className="methodology-step" key={step.id}>
            <span aria-hidden="true" className="methodology-step-marker">
              {index + 1}
            </span>
            <Disclosure
              className="methodology-step-disclosure"
              memoryKey={getMemoryKey(`step-${step.id}`)}
              summary={step.label}
            >
              <p>{step.description}</p>
              <p className="methodology-step-output">
                <span>Output</span> {step.output}
              </p>
            </Disclosure>
          </li>
        ))}
      </ol>
    </SectionFrame>
  );
}

function LayerItem({ layer }: { layer: MethodologyResearchLayer }) {
  const { isTargeted, anchorProps } = useAnchorTarget(layer.anchorId);

  return (
    <li className="methodology-layer" {...IN_PAGE_TARGET_PROPS} {...anchorProps}>
      <span aria-hidden="true" className="methodology-layer-marker">
        {layer.marker}
      </span>
      <Disclosure
        className="methodology-layer-disclosure"
        memoryKey={getMemoryKey(layer.anchorId)}
        openOnTarget
        summary={
          <>
            <span className="methodology-layer-label">{layer.label}</span>
            {isTargeted ? <LinkedTag /> : null}
            <span className="methodology-summary-hint">{layer.question}</span>
          </>
        }
      >
        <p>{layer.description}</p>
        <p className="methodology-layer-example">
          <span>Example</span> {layer.example}
        </p>
        <div className="methodology-layer-claims">
          <span className="methodology-mini-label">Typical claim types</span>
          <ul className="methodology-link-chips">
            {layer.claimTypes.map((claimType) => (
              <li key={claimType}>
                <a href={`#${getClaimTypeAnchorId(claimType)}`}>{claimTypeLabels.get(claimType)}</a>
              </li>
            ))}
          </ul>
        </div>
      </Disclosure>
    </li>
  );
}

function ThreeLayerSection() {
  return (
    <SectionFrame id={METHODOLOGY_SECTION_IDS.threeLayerRule}>
      <ol className="methodology-layers" role="list">
        {METHODOLOGY_RESEARCH_LAYERS.map((layer) => (
          <LayerItem key={layer.id} layer={layer} />
        ))}
      </ol>
      <SectionMore id={`${METHODOLOGY_SECTION_IDS.threeLayerRule}-rule`} summary="Why the layers stay apart">
        <Callout icon="layer-group">{METHODOLOGY_LAYER_RULE}</Callout>
      </SectionMore>
      <SectionLinks>
        <RouteLink icon="compass" to={APP_ROUTES.explorer}>
          See the layers in the style dossiers
        </RouteLink>
      </SectionLinks>
    </SectionFrame>
  );
}

function CriteriaSection() {
  const coreCriteria = METHODOLOGY_CRITERIA.filter(({ status }) => status === "core");
  const deferredCriteria = METHODOLOGY_CRITERIA.filter(({ status }) => status === "deferred");

  return (
    <SectionFrame id={METHODOLOGY_SECTION_IDS.criteria}>
      <SubHeading>Six core criteria</SubHeading>
      <TermList>
        {coreCriteria.map((criterion) => (
          <TermItem hint={criterion.question} key={criterion.value} term={criterion}>
            <TermValues
              label="Considers"
              values={criterion.considers.map((aspect) => ({ value: aspect, label: aspect }))}
            />
          </TermItem>
        ))}
      </TermList>

      <SubHeading>Four deferred criteria</SubHeading>
      <TermList>
        {deferredCriteria.map((criterion) => (
          <TermItem
            hint={criterion.question}
            key={criterion.value}
            tags={<MethodologyTag tone="dashed">Deferred</MethodologyTag>}
            term={criterion}
          />
        ))}
      </TermList>
    </SectionFrame>
  );
}

function ComplexityScale() {
  const { isTargeted, anchorProps } = useAnchorTarget(METHODOLOGY_COMPLEXITY_SCALE_ID);

  return (
    <div className="methodology-anchor-block" {...anchorProps}>
      <h3 className="methodology-subheading">
        <span>Implementation complexity scale</span>
        {isTargeted ? <> <LinkedTag /></> : null}
      </h3>
      <TermList>
        {METHODOLOGY_COMPLEXITY_LEVELS.map((level) => (
          <TermItem key={level.value} term={level} />
        ))}
      </TermList>
    </div>
  );
}

function EvaluationLevelsSection() {
  const conclusions = METHODOLOGY_EVALUATION_LEVELS.filter(({ kind }) => kind === "conclusion");
  const withoutConclusion = METHODOLOGY_EVALUATION_LEVELS.filter(({ kind }) => kind === "no-conclusion");

  return (
    <SectionFrame id={METHODOLOGY_SECTION_IDS.evaluationLevels}>
      <SubHeading>Levels that record a conclusion</SubHeading>
      <TermList>
        {conclusions.map((level) => (
          <TermItem key={level.value} term={level} />
        ))}
      </TermList>

      <SubHeading>States that record no conclusion</SubHeading>
      <TermList>
        {withoutConclusion.map((level) => (
          <TermItem
            key={level.value}
            tags={<MethodologyTag tone="dashed">No conclusion</MethodologyTag>}
            term={level}
          />
        ))}
      </TermList>

      <ComplexityScale />

      <SectionMore id={`${METHODOLOGY_SECTION_IDS.evaluationLevels}-rules`} summary="Rules for levels">
        <p className="methodology-more-note">
          The two states without a conclusion say honestly that there is no level. They are never shown as a
          neutral result.
        </p>
        <p className="methodology-more-note">
          Implementation complexity describes cost, not quality, so it uses its own scale. {METHODOLOGY_COMPLEXITY_NOTE}
        </p>
        <BulletList items={METHODOLOGY_EVALUATION_RULES} />
      </SectionMore>
    </SectionFrame>
  );
}

function ProductContextsSection() {
  return (
    <SectionFrame id={METHODOLOGY_SECTION_IDS.productContexts}>
      <SubHeading>Ten product types</SubHeading>
      <TermList>
        {METHODOLOGY_PRODUCT_CONTEXTS.map((context) => (
          <TermItem key={context.value} term={context}>
            <TermValues label="Typical usage" values={context.usageContextHints} />
          </TermItem>
        ))}
      </TermList>

      <SubHeading>Three separate context domains</SubHeading>
      <ul className="methodology-domains" role="list">
        {METHODOLOGY_CONTEXT_DOMAINS.map((domain) => (
          <li className="methodology-domain" key={domain.id}>
            <Disclosure
              className="methodology-domain-disclosure"
              memoryKey={getMemoryKey(`domain-${domain.id}`)}
              summary={
                <>
                  <span className="methodology-domain-label">{domain.label}</span>
                  <span className="methodology-summary-hint">{domain.question}</span>
                </>
              }
            >
              <p>{domain.meaning}</p>
              <TermValues label={`${domain.values.length} values`} values={domain.values} />
              <p className="methodology-domain-example">
                <span>Example</span> {domain.example}
              </p>
            </Disclosure>
          </li>
        ))}
      </ul>

      <SectionMore id={`${METHODOLOGY_SECTION_IDS.productContexts}-notes`} summary="How contexts are used">
        <div className="methodology-prose">
          {METHODOLOGY_CONTEXT_NOTES.map((note) => (
            <p key={note}>
              <InlineText text={note} />
            </p>
          ))}
        </div>
      </SectionMore>
    </SectionFrame>
  );
}

function ProductFitSection() {
  return (
    <SectionFrame id={METHODOLOGY_SECTION_IDS.productFitLevels}>
      <TermList>
        {METHODOLOGY_PRODUCT_FIT_LEVELS.map((level) => (
          <TermItem
            key={level.value}
            tags={level.kind === "no-conclusion"
              ? <MethodologyTag tone="dashed">No conclusion</MethodologyTag>
              : null}
            term={level}
          />
        ))}
      </TermList>
      <SectionMore id={`${METHODOLOGY_SECTION_IDS.productFitLevels}-rules`} summary="Rules for product fit">
        <BulletList items={METHODOLOGY_PRODUCT_FIT_RULES} />
      </SectionMore>
    </SectionFrame>
  );
}

function ClaimTypesSection() {
  return (
    <SectionFrame id={METHODOLOGY_SECTION_IDS.claimTypes}>
      <TermList>
        {METHODOLOGY_CLAIM_TYPES.map((claimType) => (
          <TermItem key={claimType.value} term={claimType}>
            <dl className="methodology-facts">
              <div>
                <dt>Requirement</dt>
                <dd>{claimType.requirement}</dd>
              </div>
              <div>
                <dt>Layer</dt>
                <dd>
                  <a className="methodology-inline-link" href={`#${getResearchLayerAnchorId(claimType.layer)}`}>
                    {layerLabels.get(claimType.layer)}
                  </a>
                </dd>
              </div>
            </dl>
          </TermItem>
        ))}
      </TermList>
      <SectionMore id={`${METHODOLOGY_SECTION_IDS.claimTypes}-rule`} summary="When a claim type is required">
        <Callout icon="quote-left">{METHODOLOGY_CLAIM_TYPE_NOTE}</Callout>
      </SectionMore>
    </SectionFrame>
  );
}

function SourceTypesSection() {
  return (
    <SectionFrame id={METHODOLOGY_SECTION_IDS.sourceTypes}>
      <TermList>
        {METHODOLOGY_SOURCE_TYPES.map((sourceType) => (
          <TermItem
            key={sourceType.value}
            tags={<MethodologyTag>Priority {sourceType.priority}</MethodologyTag>}
            term={sourceType}
          />
        ))}
      </TermList>
      <SectionMore id={`${METHODOLOGY_SECTION_IDS.sourceTypes}-rules`} summary="Rules for sources">
        <BulletList items={METHODOLOGY_SOURCE_RULES} />
      </SectionMore>
    </SectionFrame>
  );
}

function EvidenceStrengthSection() {
  return (
    <SectionFrame id={METHODOLOGY_SECTION_IDS.evidenceStrength}>
      <TermList>
        {METHODOLOGY_EVIDENCE_STRENGTHS.map((strength) => (
          <TermItem key={strength.value} term={strength} />
        ))}
      </TermList>
    </SectionFrame>
  );
}

function StatusSection() {
  return (
    <SectionFrame id={METHODOLOGY_SECTION_IDS.contentStatus}>
      <SubHeading>Content status</SubHeading>
      <TermList>
        {METHODOLOGY_CONTENT_STATUSES.map((status) => (
          <TermItem key={status.value} term={status} />
        ))}
      </TermList>

      <SubHeading>Review status</SubHeading>
      <p className="methodology-subheading-note">
        Review gates are listed from the first to the strongest. A record shows the strongest gate it has completed.
      </p>
      <TermList>
        {METHODOLOGY_REVIEW_STATUSES.map((status) => (
          <TermItem key={status.value} term={status} />
        ))}
      </TermList>
    </SectionFrame>
  );
}

function ComparisonRulesSection() {
  return (
    <SectionFrame id={METHODOLOGY_SECTION_IDS.comparisonRules}>
      <RuleList rules={METHODOLOGY_COMPARISON_RULES} />
      <SectionLinks>
        <RouteLink icon="scale-balanced" to={getCompareRoute()}>
          Open Compare
        </RouteLink>
      </SectionLinks>
    </SectionFrame>
  );
}

function SameContextSpecimensSection() {
  const definedScenarioIds = new Set<string>(CANONICAL_SCENARIOS.map(({ id }) => id));
  const reservedScenarioIds = SCENARIO_IDS.filter((id) => !definedScenarioIds.has(id));

  return (
    <SectionFrame id={METHODOLOGY_SECTION_IDS.sameContextSpecimens}>
      <div className="methodology-specimen-grid">
        <article className="methodology-specimen-card">
          <h3>
            <FontAwesomeIcon name="check" size={14} />
            <span>Stays identical</span>
          </h3>
          <ul>
            {METHODOLOGY_SPECIMEN_RULES.shared.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </article>
        <article className="methodology-specimen-card">
          <h3>
            <FontAwesomeIcon name="sliders" size={14} />
            <span>May change</span>
          </h3>
          <ul>
            {METHODOLOGY_SPECIMEN_RULES.mayVary.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </article>
      </div>

      <SectionMore id={`${METHODOLOGY_SECTION_IDS.sameContextSpecimens}-boundary`} summary="Where the boundary sits">
        <Callout icon="triangle-exclamation">{METHODOLOGY_SPECIMEN_RULES.boundary}</Callout>
        <div className="methodology-prose">
          <p>{METHODOLOGY_SPECIMEN_RULES.example}</p>
          <p>{METHODOLOGY_SPECIMEN_RULES.note}</p>
        </div>
      </SectionMore>

      <SectionMore
        id={`${METHODOLOGY_SECTION_IDS.sameContextSpecimens}-scenarios`}
        summary={
          <>
            <span>Shared scenarios defined today</span>
            <MethodologyTag>{CANONICAL_SCENARIOS.length}</MethodologyTag>
          </>
        }
      >
        <dl className="methodology-scenarios">
          {CANONICAL_SCENARIOS.map((scenario) => (
            <div key={scenario.id}>
              <dt>
                <span>{scenario.name}</span>{" "}
                <code className="methodology-code">{scenario.id}</code>
              </dt>
              <dd>{scenario.userGoal}</dd>
            </div>
          ))}
        </dl>
        {reservedScenarioIds.length > 0 ? (
          <div className="methodology-reserved">
            <span className="methodology-mini-label">Reserved scenario ids, not defined yet</span>
            <ul className="methodology-code-list">
              {reservedScenarioIds.map((id) => (
                <li key={id}>
                  <code className="methodology-code">{id}</code>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </SectionMore>
    </SectionFrame>
  );
}

function LimitationsSection() {
  return (
    <SectionFrame id={METHODOLOGY_SECTION_IDS.limitations}>
      <RuleList rules={METHODOLOGY_LIMITATIONS} />
      <SectionLinks>
        <RouteLink icon="timeline" to={getEvolutionRoute()}>
          Read the historical synthesis in Evolution
        </RouteLink>
      </SectionLinks>
    </SectionFrame>
  );
}

function VersioningSection() {
  return (
    <SectionFrame id={METHODOLOGY_SECTION_IDS.versioning}>
      <TermList>
        {METHODOLOGY_VERSION_FIELDS.map((field) => (
          <TermItem
            key={field.field}
            term={{ value: field.field, anchorId: field.anchorId, label: field.label, meaning: field.meaning }}
          />
        ))}
      </TermList>
      <SectionMore id={`${METHODOLOGY_SECTION_IDS.versioning}-notes`} summary="How versions change">
        <div className="methodology-prose">
          {METHODOLOGY_VERSIONING_NOTES.map((note) => (
            <p key={note}>
              <InlineText text={note} />
            </p>
          ))}
        </div>
      </SectionMore>
      <p className="methodology-version-stamp">
        <FontAwesomeIcon name="clock-rotate-left" size={14} />
        <span>
          This methodology: version <strong>{METHODOLOGY_VERSION.version}</strong>, updated{" "}
          <time dateTime={METHODOLOGY_VERSION.updatedAt}>{METHODOLOGY_VERSION.updatedAt}</time>
        </span>
      </p>
    </SectionFrame>
  );
}

const SECTION_COMPONENTS: Record<MethodologySectionId, () => ReactNode> = {
  [METHODOLOGY_SECTION_IDS.workflow]: WorkflowSection,
  [METHODOLOGY_SECTION_IDS.threeLayerRule]: ThreeLayerSection,
  [METHODOLOGY_SECTION_IDS.criteria]: CriteriaSection,
  [METHODOLOGY_SECTION_IDS.evaluationLevels]: EvaluationLevelsSection,
  [METHODOLOGY_SECTION_IDS.productContexts]: ProductContextsSection,
  [METHODOLOGY_SECTION_IDS.productFitLevels]: ProductFitSection,
  [METHODOLOGY_SECTION_IDS.claimTypes]: ClaimTypesSection,
  [METHODOLOGY_SECTION_IDS.sourceTypes]: SourceTypesSection,
  [METHODOLOGY_SECTION_IDS.evidenceStrength]: EvidenceStrengthSection,
  [METHODOLOGY_SECTION_IDS.contentStatus]: StatusSection,
  [METHODOLOGY_SECTION_IDS.comparisonRules]: ComparisonRulesSection,
  [METHODOLOGY_SECTION_IDS.sameContextSpecimens]: SameContextSpecimensSection,
  [METHODOLOGY_SECTION_IDS.limitations]: LimitationsSection,
  [METHODOLOGY_SECTION_IDS.versioning]: VersioningSection,
};

/** Every methodology section, in the `METHODOLOGY_SECTIONS` order the contents list uses. */
export function MethodologySections() {
  return (
    <>
      {METHODOLOGY_SECTIONS.map(({ id }) => {
        const Section = SECTION_COMPONENTS[id];
        return <Section key={id} />;
      })}
    </>
  );
}
