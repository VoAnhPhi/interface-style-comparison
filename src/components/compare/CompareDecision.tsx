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
import { APP_ROUTES, getMethodologyRoute, getStyleRoute } from "../../routing/routes";
import { FontAwesomeIcon, type FontAwesomeIconName } from "../icons/FontAwesomeIcon";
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

function GuidanceCard({ guidance, comparison }: GuidanceCardProps) {
  const overview = comparison.styles.find(({ id }) => id === guidance.styleId);
  const fit = overview?.contextFit;

  return (
    <article className="cmp-card cmp-guidance-card">
      <h4 className="cmp-guidance-name">{formatStyleName(guidance.styleName)}</h4>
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
      <div className="cmp-basis">
        {guidance.basis === "product-fit" && fit ? (
          <>
            <span>Based on evaluated product fit</span>
            <ProductFitBadge level={fit.level} />
          </>
        ) : (
          <span>
            {comparison.focus
              ? `Product fit for ${comparison.contextName} is not evaluated yet, so this guidance relies on production readiness and criterion levels.`
              : "General context: based on production readiness and criterion levels, not product fit."}
          </span>
        )}
      </div>
      {guidance.reason ? <p className="cmp-guidance-reason">{guidance.reason}</p> : null}
      <DetailList label="Holds when" values={guidance.conditions} />
      <DetailList label="Watch for" values={guidance.watchFor} />
      <div className="cmp-guidance-foot">
        <span className="cmp-claim">{CLAIM_TYPE_LABELS[guidance.claimType]}</span>
        {overview ? (
          <Link className="cmp-text-link" to={getStyleRoute(overview.slug)}>
            Open dossier
            <span className="cmp-visually-hidden">: {guidance.styleName}</span>
            <FontAwesomeIcon name="arrow-right" size={14} />
          </Link>
        ) : null}
      </div>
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

      <div className="cmp-decision-grid">
        <div className="cmp-card cmp-decision-block">
          <h3 className="cmp-subheading">
            <FontAwesomeIcon name="scale-balanced" size={16} />
            Trade-offs
          </h3>
          {comparison.tradeOffs.length > 0 ? (
            <>
              <p className="cmp-block-note">
                {comparison.focus
                  ? `Pairs differ on these ${comparison.contextName} focus criteria. Only evaluated levels are compared.`
                  : "Pairs differ on these core criteria. Only evaluated levels are compared."}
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

        <div className="cmp-card cmp-decision-block">
          <h3 className="cmp-subheading">
            <FontAwesomeIcon name="hourglass-half" size={16} />
            Not evaluated yet
          </h3>
          {comparison.missingData.length > 0 ? (
            <>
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
            </>
          ) : (
            <p className="cmp-empty-note">Every criterion in this comparison has an evaluated level.</p>
          )}
        </div>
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
      </div>
    </section>
  );
}
