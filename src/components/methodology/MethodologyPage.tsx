import { useMemo, useRef } from "react";
import { Link } from "react-router";
import {
  METHODOLOGY_INTRO,
  METHODOLOGY_SECTIONS,
  METHODOLOGY_VERSION,
  normalizedResearchStyles,
  summarizeMethodologyDataset,
} from "../../domain/research";
import { APP_ROUTES, getCompareRoute, getEvolutionRoute } from "../../routing/routes";
import { useDocumentTitle } from "../../routing/useDocumentTitle";
import { FontAwesomeIcon, type FontAwesomeIconName } from "../icons/FontAwesomeIcon";
import { DisclosureGroup } from "../research/Disclosure";
import { SiteHeader } from "../SiteHeader";
import { DatasetStatusPanel } from "./MethodologyDatasetStatus";
import { MethodologyContents } from "./MethodologyContents";
import { MethodologySections } from "./MethodologySections";
import { MethodologyTargetProvider } from "./MethodologyTerms";
import {
  useActiveSection,
  useHashTarget,
  useInitialHashScroll,
  useRevealHashTarget,
  useStickyChrome,
} from "./methodologyNavigation";
import "../../styles/methodology.css";

const SECTION_IDS: readonly string[] = METHODOLOGY_SECTIONS.map(({ id }) => id);

const DISCLOSURE_GROUP_ID = "methodology-definitions";

type ContinueLink = {
  to: string;
  icon: FontAwesomeIconName;
  title: string;
};

const CONTINUE_LINKS: readonly ContinueLink[] = [
  { to: APP_ROUTES.explorer, icon: "compass", title: "Explore the styles" },
  { to: getCompareRoute(), icon: "scale-balanced", title: "Compare in context" },
  { to: getEvolutionRoute(), icon: "timeline", title: "Trace the evolution" },
];

/** `/methodology`: the public research contract (S3-MET-002). */
export default function MethodologyPage() {
  const rootRef = useRef<HTMLDivElement>(null);
  const mobileContentsRef = useRef<HTMLDetailsElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const targetId = useHashTarget();
  const chrome = useStickyChrome(rootRef, mobileContentsRef);
  const activeSectionId = useActiveSection({ sectionIds: SECTION_IDS, targetId, endRef, chrome });
  const datasetStatus = useMemo(() => summarizeMethodologyDataset(normalizedResearchStyles), []);

  useDocumentTitle("Methodology");
  useInitialHashScroll(targetId);
  useRevealHashTarget(targetId);

  return (
    <div className="site-page methodology-page" ref={rootRef}>
      <SiteHeader />
      <main className="methodology-main" id="main">
        <MethodologyTargetProvider targetId={targetId}>
          <div className="methodology-shell">
            <header className="methodology-hero">
              <div className="methodology-intro">
                <p className="methodology-eyebrow">
                  <FontAwesomeIcon name="book-open" size={14} />
                  <span>{METHODOLOGY_INTRO.eyebrow}</span>
                </p>
                <h1>{METHODOLOGY_INTRO.title}</h1>
                <p className="methodology-lead">{METHODOLOGY_INTRO.lead}</p>
                <p className="methodology-meta">
                  <span>
                    Methodology version <strong>{METHODOLOGY_VERSION.version}</strong>
                  </span>
                  <span>
                    Updated <time dateTime={METHODOLOGY_VERSION.updatedAt}>{METHODOLOGY_VERSION.updatedAt}</time>
                  </span>
                </p>
              </div>
              <figure className="methodology-principle">
                <FontAwesomeIcon className="methodology-principle-icon" name="scale-balanced" size={18} />
                <blockquote>
                  <p>{METHODOLOGY_INTRO.principle}</p>
                </blockquote>
                <figcaption>{METHODOLOGY_INTRO.principleLabel}</figcaption>
              </figure>
            </header>

            <DatasetStatusPanel status={datasetStatus} />

            <div className="methodology-layout">
              <MethodologyContents
                activeId={activeSectionId}
                disclosureGroupId={DISCLOSURE_GROUP_ID}
                mobileContentsRef={mobileContentsRef}
              />
              <article aria-label="Research methodology" className="methodology-article">
                <DisclosureGroup id={DISCLOSURE_GROUP_ID}>
                  <MethodologySections />
                </DisclosureGroup>
              </article>
            </div>

            <section aria-labelledby="methodology-continue-title" className="methodology-footer">
              <h2 id="methodology-continue-title">Continue the research</h2>
              <ul className="methodology-continue" role="list">
                {CONTINUE_LINKS.map((link) => (
                  <li key={link.to}>
                    <Link to={link.to}>
                      <FontAwesomeIcon className="methodology-continue-icon" name={link.icon} size={18} />
                      <span className="methodology-continue-title">{link.title}</span>
                      <FontAwesomeIcon className="methodology-continue-arrow" name="arrow-right" size={14} />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </MethodologyTargetProvider>
        <div aria-hidden="true" className="methodology-end" ref={endRef} />
      </main>
    </div>
  );
}
