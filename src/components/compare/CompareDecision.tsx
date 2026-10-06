import { Link } from "react-router";
import {
  CLAIM_TYPE_LABELS,
  CRITERION_LABELS,
  METHODOLOGY_SECTION_IDS,
  type CompareGuidanceKind,
  type CompareMissingItem,
  type CompareNoticeKind,
  type CompareResult,
  type CompareStyleGuidance,
} from "../../domain/research";
import { APP_ROUTES, getMethodologyRoute } from "../../routing/routes";
import { FontAwesomeIcon, type FontAwesomeIconName } from "../icons/FontAwesomeIcon";
import { Disclosure } from "../research/Disclosure";
import { ProductFitBadge } from "../research/LevelBadges";
import { formatStyleName } from "./compareLabels";
import { CompareSectionHeading } from "./CompareSectionHeading";

const GUIDANCE_KIND_DISPLAY: Record<CompareGuidanceKind, { label: string; icon: FontAwesomeIconName }> = {
  choose: { label: "Choose when", icon: "circle-check" },
  "use-selectively": { label: "Use selectively", icon: "sliders" },
  "avoid-full-system": { label: "Avoid as full system", icon: "triangle-exclamation" },
};

const NOTICE_ICONS: Record<CompareNoticeKind, FontAwesomeIconName> = {
  "general-context": "compass",
  "research-draft": "hourglass-half",
  "no-trade-offs": "circle-info",
};

function describeMissingItem(item: CompareMissingItem, contextName: string): string {
  return item.kind === "criterion"
    ? CRITERION_LABELS[item.criterion]
    : `Product fit for ${contextName}`;
}

function DetailList({ label, values }: { label: string; values: readonly string[] }) {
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

type GuidanceCardProps = {
  guidance: CompareStyleGuidance;
  comparison: CompareResult;
};

function describeBasis(comparison: CompareResult): string {
  return comparison.focus
    ? `Product fit for ${comparison.contextName} is not evaluated yet, so this guidance relies on production readiness and criterion levels.`
    : "General context: based on production readiness and criterion levels, not product fit.";
}

/** The statements stay visible; the basis, reason, and conditions behind them open on demand. */
function GuidanceCard({ guidance, comparison }: GuidanceCardProps) {
  const fit = comparison.styles.find(({ id }) => id === guidance.styleId)?.contextFit;
  const restsOnFit = guidance.basis === "product-fit" && fit;

  return (
    <article className="cmp-card cmp-guidance-card">
      <div className="cmp-guidance-head">
        <h4 className="cmp-guidance-name">{formatStyleName(guidance.styleName)}</h4>
        {restsOnFit ? (
          <span className="cmp-basis">
            <span className="cmp-visually-hidden">Based on evaluated </span>
            <span className="cmp-basis-label">Product fit</span>
            <ProductFitBadge level={fit.level} />
          </span>
        ) : (
          <span className="cmp-basis">
            <span className="cmp-basis-label">Basis: readiness + levels</span>
          </span>
        )}
      </div>
      <ul className="cmp-statements">
        {guidance.statements.map((statement) => {
          const display = GUIDANCE_KIND_DISPLAY[statement.kind];

          return (
            <li className={`cmp-statement cmp-statement--${statement.kind}`} key={statement.text}>
              <span className="cmp-statement-kind">
                <FontAwesomeIcon name={display.icon} size={13} />
                {display.label}
              </span>
              <p>{statement.text}</p>
            </li>
          );
        })}
      </ul>
      <Disclosure
        className="cmp-disclosure cmp-disclosure--compact cmp-guidance-more"
        memoryKey={`compare:guidance-basis:${guidance.styleId}`}
        summary="Conditions and basis"
      >
        <p>{restsOnFit ? "Based on evaluated product fit." : describeBasis(comparison)}</p>
        {guidance.reason ? <p>{guidance.reason}</p> : null}
        <DetailList label="Holds when" values={guidance.conditions} />
        <DetailList label="Watch for" values={guidance.watchFor} />
        <span className="cmp-claim">{CLAIM_TYPE_LABELS[guidance.claimType]}</span>
      </Disclosure>
    </article>
  );
}

export function CompareDecision({ comparison }: { comparison: CompareResult }) {
  const topNotices = comparison.notices.filter(({ kind }) => kind !== "no-trade-offs");
  const tradeOffNotice = comparison.notices.find(({ kind }) => kind === "no-trade-offs");
  const names = new Map(comparison.styles.map(({ id, name }) => [id, formatStyleName(name)]));

  return (
    <section aria-labelledby="cmp-decision-title" className="cmp-section cmp-decision" id="decision-summary">
      <CompareSectionHeading
        description="Conditional guidance for the selected context. No direction is a universal winner."
        id="cmp-decision-title"
        kicker="Decision summary"
        title={comparison.focus ? `Guidance for ${comparison.contextName}` : "Guidance from general characteristics"}
      />

      {topNotices.length > 0 ? (
        <ul className="cmp-notices">
          {topNotices.map((notice) => (
            <li className={`cmp-notice cmp-notice--${notice.kind}`} key={notice.kind}>
              <FontAwesomeIcon name={NOTICE_ICONS[notice.kind]} size={15} />
              <span>{notice.message}</span>
            </li>
          ))}
        </ul>
      ) : null}

      <h3 className="cmp-subheading">When to choose each direction</h3>
      <ul className="cmp-columns" data-count={comparison.guidance.length}>
        {comparison.guidance.map((guidance) => (
          <li key={guidance.styleId}>
            <GuidanceCard comparison={comparison} guidance={guidance} />
          </li>
        ))}
      </ul>

      <div className={comparison.missingData.length > 0 ? "cmp-decision-grid" : "cmp-decision-grid is-single"}>
        <div className="cmp-card cmp-decision-block">
          <h3 className="cmp-subheading">
            <FontAwesomeIcon name="scale-balanced" size={16} />
            Trade-offs
          </h3>
          {comparison.tradeOffs.length > 0 ? (
            <>
              <p className="cmp-block-note">
                {comparison.focus
                  ? `Where pairs differ on ${comparison.contextName} focus criteria; evaluated levels only.`
                  : "Where pairs differ on core criteria; evaluated levels only."}
              </p>
              <ul className="cmp-tradeoffs">
                {comparison.tradeOffs.map((tradeOff) => (
                  <li key={tradeOff.styleIds.join("+")}>
                    {/* Each name wraps as a unit and "+" stays with the second name. */}
                    <span className="cmp-tradeoff-pair">
                      <span className="cmp-tradeoff-name">{names.get(tradeOff.styleIds[0])}</span>{" "}
                      <span className="cmp-tradeoff-name">
                        <span aria-hidden="true" className="cmp-tradeoff-plus">+</span>
                        <span className="cmp-visually-hidden">and </span>
                        {names.get(tradeOff.styleIds[1])}
                      </span>
                    </span>
                    <p>{tradeOff.text}</p>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="cmp-empty-note">{tradeOffNotice?.message}</p>
          )}
        </div>

        {comparison.missingData.length > 0 ? (
          <div className="cmp-card cmp-decision-block">
            <h3 className="cmp-subheading">
              <FontAwesomeIcon name="hourglass-half" size={16} />
              Not evaluated yet
            </h3>
            <p className="cmp-block-note">
              Missing research stays missing: these values are not treated as moderate or neutral.
            </p>
            <ul className="cmp-missing">
              {comparison.missingData.map((entry) => (
                <li key={entry.styleId}>
                  <strong>{formatStyleName(entry.styleName)}</strong>
                  <span>
                    {entry.items.map((item) => describeMissingItem(item, comparison.contextName)).join(", ")}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>

      <div className="cmp-decision-links">
        <Link className="cmp-button" to={getMethodologyRoute(METHODOLOGY_SECTION_IDS.comparisonRules)}>
          <FontAwesomeIcon name="book-open" size={15} />
          How comparison works
        </Link>
        <Link className="cmp-button cmp-button--quiet" to={APP_ROUTES.explorer}>
          <FontAwesomeIcon name="compass" size={15} />
          Browse all directions
        </Link>
        {comparison.missingData.length === 0 ? (
          <p className="cmp-empty-note cmp-decision-note">
            <FontAwesomeIcon name="circle-check" size={14} />
            Every criterion here has an evaluated level.
          </p>
        ) : null}
      </div>
    </section>
  );
}
