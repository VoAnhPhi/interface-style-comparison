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
import { SiteHeader } from "../SiteHeader";
import { DatasetStatusPanel } from "./MethodologyDatasetStatus";
import { MethodologyContents } from "./MethodologyContents";
import { MethodologySections } from "./MethodologySections";
import { MethodologyTargetProvider } from "./MethodologyTerms";
import {
  useActiveSection,
  useHashTarget,
  useInitialHashScroll,
  useStickyChrome,
} from "./methodologyNavigation";
import "../../styles/methodology.css";

const SECTION_IDS: readonly string[] = METHODOLOGY_SECTIONS.map(({ id }) => id);

type ContinueLink = {
  to: string;
  icon: FontAwesomeIconName;
  title: string;
  description: string;
};

function getContinueLinks(recordCount: number): readonly ContinueLink[] {
  return [
    {
      to: APP_ROUTES.explorer,
      icon: "compass",
      title: "Explore the styles",
      description: `Open the ${recordCount} style dossiers and their evidence.`,
    },
    {
      to: getCompareRoute(),
      icon: "scale-balanced",
      title: "Compare in context",
      description: "Place two or three directions in one product context.",
    },
    {
      to: getEvolutionRoute(),
      icon: "timeline",
      title: "Trace the evolution",
      description: "See how directions reacted to, influenced, and revived each other.",
    },
  ];
}

/** `/methodology`: the public research contract (S3-MET-002). */
export default function MethodologyPage() {
  const rootRef = useRef<HTMLDivElement>(null);
  const mobileContentsRef = useRef<HTMLDetailsElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const targetId = useHashTarget();
  const chrome = useStickyChrome(rootRef, mobileContentsRef);
  const activeSectionId = useActiveSection({ sectionIds: SECTION_IDS, targetId, endRef, chrome });
  const datasetStatus = useMemo(() => summarizeMethodologyDataset(normalizedResearchStyles), []);
  const continueLinks = getContinueLinks(datasetStatus.recordCount);

  useDocumentTitle("Methodology");
  useInitialHashScroll(targetId);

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
              <MethodologyContents activeId={activeSectionId} mobileContentsRef={mobileContentsRef} />
              <article aria-label="Research methodology" className="methodology-article">
                <MethodologySections />
              </article>
            </div>

            <section aria-labelledby="methodology-continue-title" className="methodology-footer">
              <h2 id="methodology-continue-title">Continue the research</h2>
              <ul className="methodology-continue" role="list">
                {continueLinks.map((link) => (
                  <li key={link.to}>
                    <Link to={link.to}>
                      <FontAwesomeIcon className="methodology-continue-icon" name={link.icon} size={18} />
                      <span className="methodology-continue-title">{link.title}</span>{" "}
                      <span className="methodology-continue-description">{link.description}</span>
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
