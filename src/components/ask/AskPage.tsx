import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router";
import { MAX_RESEARCH_QUESTION_LENGTH } from "../../domain/ai/types";
import { normalizedResearchStyles } from "../../domain/research";
import { RESEARCH_STATUS_LABELS } from "../../domain/research/researchStatus";
import { getStyleRoute } from "../../routing/routes";
import { useDocumentTitle } from "../../routing/useDocumentTitle";
import {
  ASK_ENDPOINT,
  type AskResponse,
  type AskUsage,
  type CitationKind,
  type CitationLabel,
} from "../../../server/ai/wire";
import { FontAwesomeIcon } from "../icons/FontAwesomeIcon";
import { SiteHeader } from "../SiteHeader";
import { ASK_QUESTION_PARAM } from "./askRoute";
import "../../styles/ask.css";

/*
 * /ask: the local AI trial (S3-AI-002). App.tsx registers it only on the dev
 * server, so the production build has neither this page nor an endpoint.
 * Other pages link here with a question in `?q=`; it fills the field and
 * waits for the reader to send it, because every question is billed.
 */

const EXAMPLES = [
  "Which directions suit a data-heavy admin dashboard, and what does each one cost?",
  "What accessibility risks does Glassmorphism carry, and when do they apply?",
  "How do Neumorphism and Skeuomorphism differ in how they show depth?",
] as const;

const KIND_LABELS: Record<CitationKind, string> = {
  source: "Source",
  claim: "Claim",
  evaluation: "Evaluation",
  fit: "Product fit",
  relationship: "Relationship",
};

const SLUGS = new Map(normalizedResearchStyles.map(({ id, slug }) => [id, slug]));

type Entry = {
  id: number;
  question: string;
  response: AskResponse;
};

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 4 });
const count = new Intl.NumberFormat("en-US");

function UsageDetails({ usage }: { usage: AskUsage }) {
  return (
    <details className="ask-usage">
      <summary>Cost and tokens</summary>
      <dl>
        <div><dt>Model</dt><dd>{usage.model}</dd></div>
        <div><dt>Input tokens</dt><dd>{count.format(usage.inputTokens)} ({count.format(usage.cachedInputTokens)} cached)</dd></div>
        <div><dt>Output tokens</dt><dd>{count.format(usage.outputTokens)} ({count.format(usage.reasoningTokens)} reasoning)</dd></div>
        <div><dt>Estimated cost</dt><dd>{usd.format(usage.estimatedCostUsd)}</dd></div>
        <div><dt>Time</dt><dd>{(usage.durationMs / 1000).toFixed(1)} s</dd></div>
      </dl>
    </details>
  );
}

/** One cited record: its kind, its label, and a link into the product (or out to the source). */
function CitationChip({ id, citation }: { id: string; citation: CitationLabel | undefined }) {
  const kind = citation ? KIND_LABELS[citation.kind] : "Record";
  const body = (
    <>
      <span className="ask-cite-kind">{kind}</span>
      <span className="ask-cite-label">{citation?.label ?? id}</span>
      {citation?.url ? <FontAwesomeIcon name="arrow-up-right-from-square" size={11} /> : null}
    </>
  );

  if (citation?.href) return <Link className="ask-cite" to={citation.href}>{body}</Link>;
  if (citation?.url) return <a className="ask-cite" href={citation.url} rel="noreferrer" target="_blank">{body}</a>;
  return <span className="ask-cite ask-cite--plain">{body}</span>;
}

function AnswerCard({ entry }: { entry: Entry }) {
  const { response } = entry;

  return (
    <article className="ask-entry">
      <h2 className="ask-question">{entry.question}</h2>
      {!response.ok ? (
        <div className="ask-error" role="alert">
          <p>
            <FontAwesomeIcon name="circle-exclamation" size={15} />
            {response.message}
          </p>
          {response.issues?.length ? (
            <ul>
              {response.issues.map((issue) => <li key={issue}>{issue}</li>)}
            </ul>
          ) : null}
        </div>
      ) : response.answer.unanswerable ? (
        <p className="ask-note">The research records cannot answer this question.</p>
      ) : (
        <>
          <div className="ask-answer">
            {response.answer.answer.map((part, index) => (
              <div className="ask-part" key={`${index}-${part.text.slice(0, 24)}`}>
                <p>{part.text}</p>
                <ul aria-label="Cited records" className="ask-citations">
                  {part.citations.map(({ id }) => (
                    <li key={id}><CitationChip citation={response.citations[id]} id={id} /></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          {response.answer.styles.length > 0 ? (
            <div className="ask-styles">
              <span>Draws on</span>
              <ul>
                {response.answer.styles.map(({ styleId, researchStatus }) => {
                  const slug = SLUGS.get(styleId);
                  const name = response.styleNames[styleId] ?? styleId;
                  return (
                    <li key={styleId}>
                      {slug ? <Link to={getStyleRoute(slug)}>{name}</Link> : <span>{name}</span>}
                      <span className="ask-status-label">{RESEARCH_STATUS_LABELS[researchStatus]}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          ) : null}
        </>
      )}
      {response.usage ? <UsageDetails usage={response.usage} /> : null}
    </article>
  );
}

export default function AskPage() {
  const fieldId = useId();
  const counterId = useId();
  const [searchParams] = useSearchParams();
  const initialQuestion = (searchParams.get(ASK_QUESTION_PARAM) ?? "").slice(0, MAX_RESEARCH_QUESTION_LENGTH);
  const [question, setQuestion] = useState(initialQuestion);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [pending, setPending] = useState<string | null>(null);
  const nextId = useRef(1);
  const controller = useRef<AbortController | null>(null);
  const fieldRef = useRef<HTMLTextAreaElement>(null);

  useDocumentTitle("Ask the research");

  // A question brought from another page is ready to send: put the caret at its end.
  useEffect(() => {
    if (!initialQuestion || !fieldRef.current) return;
    fieldRef.current.focus();
    fieldRef.current.setSelectionRange(initialQuestion.length, initialQuestion.length);
  }, [initialQuestion]);

  const trimmed = question.trim();
  const totalCost = entries.reduce((total, { response }) => total + (response.usage?.estimatedCostUsd ?? 0), 0);

  const ask = async (text: string) => {
    if (pending || text.length === 0) return;

    controller.current = new AbortController();
    setPending(text);

    let response: AskResponse;
    try {
      const reply = await fetch(ASK_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: text }),
        signal: controller.current.signal,
      });
      response = (await reply.json()) as AskResponse;
    } catch (error) {
      response = {
        ok: false,
        code: "unavailable",
        message: error instanceof DOMException && error.name === "AbortError"
          ? "Stopped."
          : "The dev server did not answer. Is `npm run dev` running?",
      };
    }

    setEntries((current) => [{ id: nextId.current++, question: text, response }, ...current]);
    setPending(null);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void ask(trimmed);
  };

  return (
    <div className="site-page ask-page">
      <SiteHeader />
      <main className="ask-main" id="main">
        <div aria-hidden="true" className="ask-wash" />
        <header className="ask-hero">
          <span className="ask-badge">Local trial</span>
          <h1>Ask the research</h1>
          <p>Answers come only from the approved research records, and every line cites them.</p>
        </header>

        <form className="ask-form" onSubmit={handleSubmit}>
          <label className="ask-label" htmlFor={fieldId}>Your question</label>
          <textarea
            aria-describedby={counterId}
            id={fieldId}
            maxLength={MAX_RESEARCH_QUESTION_LENGTH}
            onChange={(event) => setQuestion(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
                event.preventDefault();
                void ask(trimmed);
              }
            }}
            placeholder="Ask about a style, a comparison, or the product you are building"
            ref={fieldRef}
            rows={3}
            value={question}
          />
          <div className="ask-form-row">
            <span className="ask-counter" id={counterId}>
              {question.length} / {MAX_RESEARCH_QUESTION_LENGTH}. Ctrl+Enter sends. Each question is billed to your OpenAI key.
            </span>
            <div className="ask-actions">
              {pending ? (
                <button className="ask-button ask-button--quiet" onClick={() => controller.current?.abort()} type="button">
                  Stop
                </button>
              ) : null}
              <button className="ask-button" disabled={pending !== null || trimmed.length === 0} type="submit">
                Ask
              </button>
            </div>
          </div>
        </form>

        <div className="ask-examples">
          <span>Try</span>
          <ul>
            {EXAMPLES.map((example) => (
              <li key={example}>
                <button className="ask-example" disabled={pending !== null} onClick={() => setQuestion(example)} type="button">
                  {example}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <p aria-live="polite" className="ask-status" role="status">
          {pending ? "Reading the research records. A first question can take a while." : ""}
        </p>

        {pending ? (
          <article aria-hidden="true" className="ask-entry ask-entry--pending">
            <h2 className="ask-question">{pending}</h2>
            <span className="ask-skeleton" />
            <span className="ask-skeleton ask-skeleton--short" />
          </article>
        ) : null}

        {entries.length > 0 ? (
          <section aria-label="Answers" className="ask-list">
            {entries.map((entry) => <AnswerCard entry={entry} key={entry.id} />)}
            <p className="ask-total">
              {entries.length} {entries.length === 1 ? "question" : "questions"} this session, estimated{" "}
              {usd.format(totalCost)} in total.
            </p>
          </section>
        ) : null}
      </main>
    </div>
  );
}
