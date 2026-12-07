import type { Ref } from "react";
import { Link } from "react-router";
import { AskAboutLink } from "../ask/AskAboutLink";
import {
  CLAIM_TYPE_LABELS,
  CRITERION_LABELS,
  FINDER_PRIORITY_LABELS,
  PRODUCT_FIT_LEVEL_LABELS,
  PRODUCT_TYPE_LABELS,
  RECOMMENDATION_LEVEL_LABELS,
  RESEARCH_STATUS_LABELS,
  RISK_SEVERITY_LABELS,
  RISK_TYPE_LABELS,
  USAGE_CONTEXT_LABELS,
  VISUAL_DNA_LABELS,
  serializeCompareQuery,
  type ClaimType,
  type EvaluationCriterion,
  type FinderMissingData,
  type FinderRecommendation,
  type FinderRelation,
  type FinderResult,
  type FinderSignal,
  type StyleId,
} from "../../domain/research";
import { METHODOLOGY_SECTION_IDS } from "../../domain/research/methodology";
import { getCompareRoute, getMethodologyRoute, getStyleRoute } from "../../routing/routes";
import { formatStyleName } from "../compare/compareLabels";
import { FontAwesomeIcon } from "../icons/FontAwesomeIcon";
import { Disclosure } from "../research/Disclosure";
import {
  ComplexityBadge,
  DimensionMeter,
  EvaluationLevelBadge,
  RecommendationLevelBadge,
} from "../research/LevelBadges";
import { STYLE_IMAGES } from "../research/styleImagery";

/** The first directions open as full cards; they are also the ones the Compare link holds. */
const FULL_CARD_COUNT = 3;

/** For a cost, leading means a lower level, so the phrase says so. */
const ADVANTAGE_LABELS: Record<EvaluationCriterion, string> = {
  ...CRITERION_LABELS,
  "implementation-complexity": "Lower implementation complexity",
  "performance-risk": "Lower performance risk",
};

function joinList(items: readonly string[]): string {
  if (items.length < 2) return items.join("");
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(", ")}, and ${items[items.length - 1]}`;
}

function listAdvantages(criteria: readonly EvaluationCriterion[]): string {
  return joinList(criteria.map((criterion) => ADVANTAGE_LABELS[criterion].toLowerCase()));
}

function getSignalName(signal: FinderSignal): string {
  return signal.kind === "visual-dna" ? VISUAL_DNA_LABELS[signal.dimension] : CRITERION_LABELS[signal.criterion];
}

function SignalLevel({ signal }: { signal: FinderSignal }) {
  if (signal.kind === "cost") return <ComplexityBadge level={signal.level} />;
  return signal.kind === "visual-dna"
    ? <DimensionMeter level={signal.level} />
    : <EvaluationLevelBadge level={signal.level} />;
}

function Claim({ type }: { type: ClaimType }) {
  return <span className="cmp-claim">{CLAIM_TYPE_LABELS[type]}</span>;
}

/** A level and the record's own reason for it. */
function SignalRow({ signal }: { signal: FinderSignal }) {
  return (
    <li className="fnd-signal">
      <span className="fnd-signal-head">
        <span className="fnd-signal-name">{getSignalName(signal)}</span>
        <SignalLevel signal={signal} />
      </span>
      <p>{signal.reason} <Claim type={signal.claimType} /></p>
    </li>
  );
}

function TextList({ label, values }: { label: string; values: readonly string[] }) {
  if (values.length === 0) return null;

  return (
    <div className="cmp-detail-list">
      <strong>{label}</strong>
      <ul>
        {values.map((value) => <li key={value}>{value}</li>)}
      </ul>
    </div>
  );
}

/** Explains a fit that a constraint lowered, so the level never contradicts the record. */
function describeLoweredFit({ level, productFit, risks }: FinderRecommendation): string | null {
  const unlowered = productFit === "excellent" ? "very-strong-fit" : "strong-fit";

  if ((productFit !== "excellent" && productFit !== "high") || level === unlowered) return null;

  const count = risks.filter(({ severity }) => severity === "critical" || severity === "high").length;

  return `The product fit is ${PRODUCT_FIT_LEVEL_LABELS[productFit].replace(" fit", "").toLowerCase()}. Your constraints lower it to ${RECOMMENDATION_LEVEL_LABELS[level].toLowerCase()} because of ${count === 1 ? "the risk" : "the risks"} below.`;
}

function Risks({ recommendation }: { recommendation: FinderRecommendation }) {
  if (recommendation.risks.length === 0) return null;

  return (
    <div className="fnd-block">
      <h4>Risks from your constraints</h4>
      <ul className="fnd-risks">
        {recommendation.risks.map((risk) => (
          <li className="fnd-risk" data-severity={risk.severity} key={risk.constraint}>
            <p className="fnd-risk-title">
              <FontAwesomeIcon name="triangle-exclamation" size={14} />
              {RISK_TYPE_LABELS[risk.riskType]}: {RISK_SEVERITY_LABELS[risk.severity].toLowerCase()} risk
            </p>
            <p>{risk.condition}</p>
            <ul className="fnd-signals">
              {risk.signals.map((signal) => <SignalRow key={getSignalName(signal)} signal={signal} />)}
            </ul>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Relations({ recommendation }: { recommendation: FinderRecommendation }) {
  const { alternative, tradeOff } = recommendation;

  return (
    <div className="fnd-relations">
      {tradeOff ? (
        <div className="fnd-block">
          <h4>Trade-off with {formatStyleName(tradeOff.name)}</h4>
          <ul className="fnd-trade">
            {tradeOff.gains.length > 0 ? (
              <li>
                <FontAwesomeIcon name="plus" size={13} />
                <span>Gains {listAdvantages(tradeOff.gains)}.</span>
              </li>
            ) : null}
            <li>
              <FontAwesomeIcon name="minus" size={13} />
              <span>
                {tradeOff.givesUp.length > 0
                  ? `Gives up ${listAdvantages(tradeOff.givesUp)}.`
                  : "Gives up nothing on the ten criteria."}
              </span>
            </li>
          </ul>
        </div>
      ) : null}
      {alternative ? <Alternative alternative={alternative} /> : null}
    </div>
  );
}

function Alternative({ alternative }: { alternative: FinderRelation }) {
  return (
    <div className="fnd-block">
      <h4>Alternative</h4>
      <p>
        <Link className="fnd-inline-link" to={getStyleRoute(alternative.slug)}>{formatStyleName(alternative.name)}</Link>
        {" "}({RECOMMENDATION_LEVEL_LABELS[alternative.level].toLowerCase()})
        {alternative.givesUp.length > 0
          ? `: consider it if these matter more: ${listAdvantages(alternative.givesUp)}.`
          : ": it leads on none of the ten criteria."}
      </p>
    </div>
  );
}

function Evidence({ recommendation }: { recommendation: FinderRecommendation }) {
  const { conditions, priorities, styleId, usageConflicts, watchFor } = recommendation;

  return (
    <Disclosure
      className="cmp-disclosure fnd-evidence"
      memoryKey={`finder:evidence:${styleId}`}
      summary="Conditions and evidence"
      summaryLabel={`Conditions and evidence for ${recommendation.name}`}
    >
      <TextList label="Holds when" values={conditions} />
      <TextList label="Watch for" values={watchFor} />
      {priorities.map(({ priority, signals }) => (
        <div className="cmp-detail-list" key={priority}>
          <strong>Your priority: {FINDER_PRIORITY_LABELS[priority]}</strong>
          <ul className="fnd-signals">
            {signals.map((signal) => <SignalRow key={getSignalName(signal)} signal={signal} />)}
          </ul>
        </div>
      ))}
      {usageConflicts.map(({ usageContext, signals }) => (
        <div className="cmp-detail-list" key={usageContext}>
          <strong>Conflicts with: {USAGE_CONTEXT_LABELS[usageContext]}</strong>
          <ul className="fnd-signals">
            {signals.map((signal) => <SignalRow key={getSignalName(signal)} signal={signal} />)}
          </ul>
        </div>
      ))}
    </Disclosure>
  );
}

function WhyAndWhere({ recommendation }: { recommendation: FinderRecommendation }) {
  const { fitsWhere, level, reasons, usageConflicts } = recommendation;
  const [fitReason, ...supporting] = reasons;
  const lowered = describeLoweredFit(recommendation);
  const supportedPriorities = supporting.flatMap(({ source }) =>
    (source === "product-fit" ? [] : [FINDER_PRIORITY_LABELS[source]]));

  return (
    <>
      <div className="fnd-block">
        <h4>{level === "use-selectively" || level === "low-fit" ? "Why this level" : "Why it fits"}</h4>
        <p>{fitReason.text} <Claim type={fitReason.claimType} /></p>
        {supportedPriorities.length > 0 ? (
          <p className="fnd-supports">
            <FontAwesomeIcon name="check" size={13} />
            <span>Supports your priorities: {joinList(supportedPriorities)}.</span>
          </p>
        ) : null}
        {usageConflicts.length > 0 ? (
          <p className="fnd-conflicts">
            <FontAwesomeIcon name="circle-exclamation" size={13} />
            <span>
              Conflicts with how it will be used:{" "}
              {joinList(usageConflicts.map(({ usageContext }) => USAGE_CONTEXT_LABELS[usageContext]))}.
            </span>
          </p>
        ) : null}
        {lowered ? (
          <p className="fnd-conflicts">
            <FontAwesomeIcon name="circle-info" size={13} />
            <span>{lowered}</span>
          </p>
        ) : null}
      </div>
      <div className="fnd-block">
        <h4>Where it fits</h4>
        <ul className="fnd-list">
          {fitsWhere.map((value) => <li key={value}>{value}</li>)}
        </ul>
      </div>
    </>
  );
}

function RisksAndTradeOffs({ recommendation }: { recommendation: FinderRecommendation }) {
  const { responsive } = recommendation;

  return (
    <>
      <Risks recommendation={recommendation} />
      {responsive ? (
        <div className="fnd-block">
          <h4>On mobile</h4>
          <ul className="fnd-signals"><SignalRow signal={responsive} /></ul>
        </div>
      ) : null}
      <Relations recommendation={recommendation} />
    </>
  );
}

function RecommendationBody({ recommendation }: { recommendation: FinderRecommendation }) {
  return (
    <div className="fnd-body">
      <WhyAndWhere recommendation={recommendation} />
      <RisksAndTradeOffs recommendation={recommendation} />
      <Evidence recommendation={recommendation} />
    </div>
  );
}

function StyleHeading({ recommendation }: { recommendation: FinderRecommendation }) {
  return (
    <div className="fnd-card-text">
      <h3 className="fnd-card-name">
        <Link to={getStyleRoute(recommendation.slug)}>{formatStyleName(recommendation.name)}</Link>
      </h3>
      <p className="fnd-card-meta">
        <RecommendationLevelBadge level={recommendation.level} />
        <span>{RESEARCH_STATUS_LABELS[recommendation.researchStatus]} research</span>
      </p>
    </div>
  );
}

function RecommendationCard({ recommendation }: { recommendation: FinderRecommendation }) {
  const image = STYLE_IMAGES[recommendation.styleId as StyleId];

  return (
    <article className="cmp-card fnd-card">
      <header className="fnd-card-head">
        {image ? (
          <img
            alt=""
            className="fnd-card-image"
            decoding="async"
            height={image.height}
            src={image.src}
            width={image.width}
          />
        ) : null}
        <StyleHeading recommendation={recommendation} />
      </header>
      <RecommendationBody recommendation={recommendation} />
    </article>
  );
}

function RiskSummary({ risks }: Pick<FinderRecommendation, "risks">) {
  if (risks.length === 0) return null;

  return (
    <span className="fnd-row-risks">
      Risks: {risks.map(({ riskType, severity }) =>
        `${RISK_TYPE_LABELS[riskType].toLowerCase()} (${RISK_SEVERITY_LABELS[severity].toLowerCase()})`).join(", ")}
    </span>
  );
}

/** A direction for selected surfaces: the surfaces stay visible, the rest opens on demand. */
function SelectiveCard({ recommendation }: { recommendation: FinderRecommendation }) {
  return (
    <article className="cmp-card fnd-card">
      <StyleHeading recommendation={recommendation} />
      <div className="fnd-body">
        <WhyAndWhere recommendation={recommendation} />
        <RiskSummary risks={recommendation.risks} />
        <Disclosure
          className="cmp-disclosure fnd-evidence"
          memoryKey={`finder:selective:${recommendation.styleId}`}
          summary="Risks and trade-offs"
          summaryLabel={`Risks and trade-offs for ${recommendation.name}`}
        >
          <div className="fnd-body">
            <RisksAndTradeOffs recommendation={recommendation} />
          </div>
        </Disclosure>
        <Evidence recommendation={recommendation} />
      </div>
    </article>
  );
}

/** A direction as one row. Its risks stay visible while the row is closed. */
function RecommendationRow({ recommendation }: { recommendation: FinderRecommendation }) {
  const { level, name, risks, slug, styleId } = recommendation;

  return (
    <Disclosure
      className="fnd-row"
      memoryKey={`finder:row:${styleId}`}
      summary={(
        <span className="fnd-row-summary">
          <span className="fnd-row-text">
            <span className="fnd-row-name">{formatStyleName(name)}</span>
            <RiskSummary risks={risks} />
          </span>
          <RecommendationLevelBadge level={level} />
        </span>
      )}
    >
      <p className="fnd-row-links">
        <Link className="fnd-inline-link" to={getStyleRoute(slug)}>Open the {formatStyleName(name)} dossier</Link>
        <span>{RESEARCH_STATUS_LABELS[recommendation.researchStatus]} research</span>
      </p>
      <RecommendationBody recommendation={recommendation} />
    </Disclosure>
  );
}

function describeMissing({ item, styleName }: FinderMissingData): string {
  return item.kind === "criterion"
    ? `${styleName}: ${CRITERION_LABELS[item.criterion]}`
    : `${styleName}: product fit for ${PRODUCT_TYPE_LABELS[item.productType]}`;
}

function pluralize(count: number, noun: string): string {
  return `${count} ${noun}${count === 1 ? "" : "s"}`;
}

function HowFinderWorks() {
  return (
    <Disclosure className="cmp-disclosure fnd-how" memoryKey="finder:how-it-works" summary="How Finder works">
      <ul className="fnd-list">
        <li>
          Product fit sets the level: an excellent fit is a very strong fit, high is strong, medium is conditional,
          and low is shown only as an explained alternative.
        </li>
        <li>
          Constraints can only lower an excellent or high fit. One high risk turns a very strong fit into a strong
          fit. A critical risk, or two high risks, makes either one conditional.
        </li>
        <li>
          Priorities, usage, and constraints order directions that share a level. Finder shows no score, and no
          direction wins overall.
        </li>
        <li>A usage conflicts with a direction when a criterion it depends on requires care or is weak.</li>
        <li>Directions to use selectively are never suggested for the full system.</li>
        <li>Trade-offs compare the levels on all ten criteria. Missing research is left out and listed.</li>
      </ul>
      <p>
        These rules are the project's own judgment. <Claim type="project-inference" />
      </p>
      <Link className="cmp-text-link" to={getMethodologyRoute(METHODOLOGY_SECTION_IDS.productFitLevels)}>
        What each product fit level means
        <FontAwesomeIcon name="arrow-right" size={14} />
      </Link>
    </Disclosure>
  );
}

type FinderResultsProps = {
  result: FinderResult;
  headingRef: Ref<HTMLHeadingElement>;
};

export function FinderResults({ result, headingRef }: FinderResultsProps) {
  const { answers, compareSlugs, lowFit, missingData, notRecommended, recommendations, selective } = result;
  const productName = PRODUCT_TYPE_LABELS[answers.productType];
  const cards = recommendations.slice(0, FULL_CARD_COUNT);
  const rows = recommendations.slice(FULL_CARD_COUNT);
  const compared = [...recommendations, ...lowFit, ...selective].filter(({ slug }) => compareSlugs.includes(slug));

  return (
    <section aria-labelledby="fnd-results-title" className="fnd-results">
      <header className="fnd-results-head">
        <div>
          <h2 id="fnd-results-title" ref={headingRef} tabIndex={-1}>Directions for {productName}</h2>
          <p role="status">
            {pluralize(recommendations.length, "direction")} for the full system
            {selective.length > 0 ? `, ${selective.length} for selected surfaces` : ""}.
          </p>
        </div>
        {compared.length > 1 ? (
          <Link
            aria-describedby="fnd-compare-names"
            className="fnd-compare"
            to={getCompareRoute(serializeCompareQuery({ styles: compareSlugs, context: answers.productType }))}
          >
            Compare these directions
            <FontAwesomeIcon name="arrow-right" size={14} />
          </Link>
        ) : null}
        {import.meta.env.DEV && recommendations.length > 0 ? (
          <AskAboutLink
            question={`For a ${productName}, what does each of ${joinList(recommendations.slice(0, 3).map(({ name }) => formatStyleName(name)))} trade off?`}
          >
            Ask AI about these directions
          </AskAboutLink>
        ) : null}
        {compared.length > 1 ? (
          <p className="fnd-compare-names" id="fnd-compare-names">
            Compare opens with {joinList(compared.map(({ name }) => formatStyleName(name)))}.
          </p>
        ) : null}
      </header>

      {recommendations.length === 0 ? (
        <p className="fnd-empty-note">
          No direction can carry the full system here. The directions below explain why.
        </p>
      ) : null}

      <ul className="fnd-cards">
        {cards.map((recommendation) => (
          <li key={recommendation.styleId}><RecommendationCard recommendation={recommendation} /></li>
        ))}
      </ul>

      {rows.length > 0 ? (
        <div className="fnd-group">
          <h3 className="fnd-group-title">Also possible</h3>
          <div className="fnd-rows">
            {rows.map((recommendation) => (
              <RecommendationRow key={recommendation.styleId} recommendation={recommendation} />
            ))}
          </div>
        </div>
      ) : null}

      {selective.length > 0 ? (
        <div className="fnd-group">
          <h3 className="fnd-group-title">Works on selected surfaces</h3>
          <p className="fnd-group-note">Not for the full system. Each one names the surfaces it suits.</p>
          <ul className="fnd-cards">
            {selective.map((recommendation) => (
              <li key={recommendation.styleId}><SelectiveCard recommendation={recommendation} /></li>
            ))}
          </ul>
        </div>
      ) : null}

      {lowFit.length > 0 ? (
        <div className="fnd-group">
          <h3 className="fnd-group-title">Low fit</h3>
          <p className="fnd-group-note">Alternatives with a clear cost for this product.</p>
          <div className="fnd-rows">
            {lowFit.map((recommendation) => (
              <RecommendationRow key={recommendation.styleId} recommendation={recommendation} />
            ))}
          </div>
        </div>
      ) : null}

      {notRecommended.length > 0 ? (
        <Disclosure
          className="fnd-row fnd-excluded"
          memoryKey="finder:not-recommended"
          summary={`Not recommended for this product (${notRecommended.length})`}
        >
          <ul className="fnd-exclusions">
            {notRecommended.map(({ claimType, name, reason, researchStatus, slug, styleId }) => (
              <li key={styleId}>
                <Link className="fnd-inline-link" to={getStyleRoute(slug)}>{formatStyleName(name)}</Link>
                <p>{reason} <Claim type={claimType} /></p>
                <p className="fnd-step-note">{RESEARCH_STATUS_LABELS[researchStatus]} research</p>
              </li>
            ))}
          </ul>
        </Disclosure>
      ) : null}

      {missingData.length > 0 ? (
        <div className="fnd-missing">
          <h3 className="fnd-group-title">Left out: not evaluated yet</h3>
          <ul className="fnd-list">
            {missingData.map((entry) => {
              const text = describeMissing(entry);
              return <li key={text}>{text}</li>;
            })}
          </ul>
        </div>
      ) : null}

      <HowFinderWorks />
    </section>
  );
}
