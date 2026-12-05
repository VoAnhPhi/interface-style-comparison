import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { flushSync } from "react-dom";
import type { DesignStyle } from "../../../data/designStyles";
import { Disclosure } from "../../research/Disclosure";
import { countLabel, getReferenceSectionId, REFERENCE_SECTIONS } from "../dossierSections";
import type { DossierTab } from "../types";

/*
 * The renderer reference sections. Renderer stylesheets theme their internals
 * (.read-block, .token-group > h3, .examples-view > section > h3, ...), so the
 * containers and headings keep their classes and parents; disclosures only
 * ever wrap leaf content inside them.
 */

function ReferenceDisclosure({ children, memoryKey, summary }: { children: ReactNode; memoryKey: string; summary: string }) {
  return (
    <Disclosure
      className="dossier-reference-more"
      memoryKey={memoryKey}
      summary={<span className="dossier-row-label">{summary}</span>}
    >
      {children}
    </Disclosure>
  );
}

function ReadList({ items }: { items: readonly string[] }) {
  return (
    <ul>
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

function OverviewTab({ style }: { style: DesignStyle }) {
  const risks = [...style.weaknesses, ...style.accessibilityRisks.slice(0, 1)];

  return (
    <div className="dossier-grid">
      <section className="read-block">
        <h3>Why it works</h3>
        <ReferenceDisclosure memoryKey={`${style.id}:reference:strengths`} summary={countLabel(style.strengths.length, "reason")}>
          <ReadList items={style.strengths} />
        </ReferenceDisclosure>
      </section>
      <section className="read-block">
        <h3>Risks</h3>
        <ReferenceDisclosure memoryKey={`${style.id}:reference:risks`} summary={countLabel(risks.length, "risk")}>
          <ReadList items={risks} />
        </ReferenceDisclosure>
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
          <ReferenceDisclosure
            memoryKey={`${style.id}:reference:signals`}
            summary={countLabel(style.distinguishingSignals.length, "signal")}
          >
            <ReadList items={style.distinguishingSignals} />
          </ReferenceDisclosure>
        </section>
      ) : null}
    </div>
  );
}

const TOKEN_RULES = ["typography", "radius", "shadow", "border", "spacing", "density", "motion"] as const;

const TOKEN_RULE_LABELS: Record<(typeof TOKEN_RULES)[number], string> = {
  typography: "Typography",
  radius: "Radius",
  shadow: "Shadow",
  border: "Border",
  spacing: "Spacing",
  density: "Density",
  motion: "Motion",
};

function TokensTab({ style }: { style: DesignStyle }) {
  const { visualRuleUsage } = style;
  const hasApplied = Boolean(style.colorTokens?.length || visualRuleUsage || style.dossierUsage?.length);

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
        <dl className="token-list">
          {TOKEN_RULES.map((rule) => (
            <div key={rule}>
              <dt>{TOKEN_RULE_LABELS[rule]}</dt>
              <dd>{style.tokenRecipe[rule]}</dd>
            </div>
          ))}
        </dl>
      </section>

      {hasApplied ? (
        <ReferenceDisclosure memoryKey={`${style.id}:reference:tokens-applied`} summary="How this dossier applies them">
          <div className="tokens-view">
            {style.colorTokens?.length ? (
              <section className="token-group">
                <h3>Color roles in use</h3>
                <div className="token-usage-list">
                  {style.colorTokens.map((token) => (
                    <article key={token.name}>
                      <strong>{token.name}</strong>
                      <p>{token.description}</p>
                      <p>Used in: {token.usage}</p>
                    </article>
                  ))}
                </div>
              </section>
            ) : null}
            {visualRuleUsage ? (
              <section className="token-group">
                <h3>Rules used here</h3>
                <dl className="token-list">
                  {TOKEN_RULES.map((rule) => (
                    <div key={rule}>
                      <dt>{TOKEN_RULE_LABELS[rule]}</dt>
                      <dd>{visualRuleUsage[rule]}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            ) : null}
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
        </ReferenceDisclosure>
      ) : null}
    </div>
  );
}

/** Common patterns render once, in the research Patterns section; anatomy stays here. */
function PatternsTab({ style }: { style: DesignStyle }) {
  return (
    <div className="patterns-view is-single">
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
                <Disclosure
                  className="dossier-example"
                  memoryKey={`${style.id}:reference:example:${title}:${example.label}`}
                  summary={<strong>{example.label}</strong>}
                >
                  <p>{example.detail}</p>
                </Disclosure>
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
        <ReferenceDisclosure
          memoryKey={`${style.id}:reference:implementation-notes`}
          summary={countLabel(style.implementationNotes.length, "note")}
        >
          <ul className="implementation-list">
            {style.implementationNotes.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </ReferenceDisclosure>
      </section>
    </div>
  );
}

/**
 * One reference panel. An inactive panel is folded with `hidden="until-found"`,
 * so find-in-page, a deep link, or a section link still reaches it and makes
 * it the active tab.
 */
function ReferencePanel({
  children,
  id,
  isActive,
  label,
  onActivate,
  sectionId,
}: {
  children: ReactNode;
  id: DossierTab;
  isActive: boolean;
  label: string;
  onActivate: () => void;
  sectionId: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const onActivateRef = useRef(onActivate);

  useEffect(() => {
    onActivateRef.current = onActivate;
  }, [onActivate]);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (isActive) element.removeAttribute("hidden");
    else element.setAttribute("hidden", "until-found");
  }, [isActive]);

  useEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    // Synchronous, so a link that reveals this panel measures the layout with the other tabs already folded.
    const handleBeforeMatch = () => flushSync(() => onActivateRef.current());
    element.addEventListener("beforematch", handleBeforeMatch);
    return () => element.removeEventListener("beforematch", handleBeforeMatch);
  }, []);

  return (
    <section
      aria-labelledby={`${sectionId}-tab`}
      className={`dossier-section dossier-section-${id}`}
      id={sectionId}
      ref={ref}
      role="tabpanel"
      tabIndex={0}
    >
      <h3 className="dossier-section-title">{label}</h3>
      {children}
    </section>
  );
}

/**
 * The four reference sections a renderer places through renderTab, as tabs:
 * one shows at a time, the others stay in the page for find-in-page and links.
 * They keep their ids and classes, which the renderer stylesheets theme.
 */
export function DossierReference({ className = "", style }: { className?: string; style: DesignStyle }) {
  const [activeId, setActiveId] = useState<DossierTab>(REFERENCE_SECTIONS[0].id);
  const tabRefs = useRef(new Map<DossierTab, HTMLButtonElement>());
  const sectionContent: Record<DossierTab, ReactNode> = {
    overview: <OverviewTab style={style} />,
    tokens: <TokensTab style={style} />,
    patterns: <PatternsTab style={style} />,
    examples: <ExamplesTab style={style} />,
  };

  const moveTo = (index: number) => {
    const next = REFERENCE_SECTIONS[(index + REFERENCE_SECTIONS.length) % REFERENCE_SECTIONS.length];
    setActiveId(next.id);
    tabRefs.current.get(next.id)?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const keys: Record<string, number> = {
      ArrowRight: index + 1,
      ArrowLeft: index - 1,
      Home: 0,
      End: REFERENCE_SECTIONS.length - 1,
    };
    if (!(event.key in keys)) return;
    event.preventDefault();
    moveTo(keys[event.key]);
  };

  return (
    <div className={`dossier-content dossier-content-stacked ${className}`}>
      <div aria-label={`${style.name} reference`} className="dossier-reference-tabs" role="tablist">
        {REFERENCE_SECTIONS.map((section, index) => {
          const sectionId = getReferenceSectionId(style.id, section.id);
          const isActive = section.id === activeId;

          return (
            <button
              aria-controls={sectionId}
              aria-selected={isActive}
              className="dossier-reference-tab"
              id={`${sectionId}-tab`}
              key={section.id}
              onClick={() => setActiveId(section.id)}
              onKeyDown={(event) => handleKeyDown(event, index)}
              ref={(element) => {
                if (element) tabRefs.current.set(section.id, element);
                else tabRefs.current.delete(section.id);
              }}
              role="tab"
              tabIndex={isActive ? 0 : -1}
              type="button"
            >
              {section.label}
            </button>
          );
        })}
      </div>
      {REFERENCE_SECTIONS.map((section) => (
        <ReferencePanel
          id={section.id}
          isActive={section.id === activeId}
          key={section.id}
          label={section.label}
          onActivate={() => setActiveId(section.id)}
          sectionId={getReferenceSectionId(style.id, section.id)}
        >
          {sectionContent[section.id]}
        </ReferencePanel>
      ))}
    </div>
  );
}
