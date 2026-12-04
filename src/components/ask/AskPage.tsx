import { useId, useRef, useState, type FormEvent } from "react";
import { MAX_RESEARCH_QUESTION_LENGTH } from "../../domain/ai/types";
import { RESEARCH_STATUS_LABELS } from "../../domain/research/researchStatus";
import { useDocumentTitle } from "../../routing/useDocumentTitle";
import { ASK_ENDPOINT, type AskResponse, type AskUsage } from "../../../server/ai/wire";
import { FontAwesomeIcon } from "../icons/FontAwesomeIcon";
import { SiteHeader } from "../SiteHeader";
import "../../styles/compare.css";
import "../../styles/ask.css";

/*
 * /ask: the local AI trial (S3-AI-002). App.tsx registers it only on the dev
 * server, so the production build has neither this page nor an endpoint.
 */

const EXAMPLES = [
  "Which directions suit a data-heavy admin dashboard, and what does each one cost?",
  "What accessibility risks does Glassmorphism carry, and when do they apply?",
  "How do Neumorphism and Skeuomorphism differ in how they show depth?",
] as const;

type Entry = {
  id: number;
  question: string;
  response: AskResponse;
};

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 4 });
const count = new Intl.NumberFormat("en-US");

function UsageLine({ usage }: { usage: AskUsage }) {
  return (
    <dl className="ask-usage">
      <div><dt>Model</dt><dd>{usage.model}</dd></div>
      <div><dt>Input tokens</dt><dd>{count.format(usage.inputTokens)} ({count.format(usage.cachedInputTokens)} cached)</dd></div>
      <div><dt>Output tokens</dt><dd>{count.format(usage.outputTokens)} ({count.format(usage.reasoningTokens)} reasoning)</dd></div>
      <div><dt>Estimated cost</dt><dd>{usd.format(usage.estimatedCostUsd)}</dd></div>
      <div><dt>Time</dt><dd>{(usage.durationMs / 1000).toFixed(1)} s</dd></div>
    </dl>
  );
}

function AnswerCard({ entry }: { entry: Entry }) {
  const { response } = entry;

  return (
    <article className="cmp-card ask-entry">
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
                <ul className="ask-citations" aria-label="Cited records">
                  {part.citations.map(({ id }) => {
                    const citation = response.citations[id];
                    const label = citation?.label ?? id;

                    return (
                      <li key={id}>
                        {citation?.url ? (
                          <a href={citation.url} rel="noreferrer" target="_blank">{label}</a>
                        ) : (
                          <span>{label}</span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
          {response.answer.styles.length > 0 ? (
            <p className="ask-styles">
              Draws on:{" "}
              {response.answer.styles
                .map(({ styleId, researchStatus }) =>
                  `${response.styleNames[styleId] ?? styleId} (${RESEARCH_STATUS_LABELS[researchStatus]})`)
                .join(", ")}
            </p>
          ) : null}
        </>
      )}
      {response.usage ? <UsageLine usage={response.usage} /> : null}
    </article>
  );
}

export default function AskPage() {
  const fieldId = useId();
  const counterId = useId();
  const [question, setQuestion] = useState("");
  const [entries, setEntries] = useState<Entry[]>([]);
  const [pending, setPending] = useState<string | null>(null);
  const nextId = useRef(1);
  const controller = useRef<AbortController | null>(null);

  useDocumentTitle("Ask the research");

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
    <div className="site-page cmp-page ask-page">
      <SiteHeader />
      <main className="cmp-main" id="main">
        <header className="cmp-hero">
          <span className="cmp-kicker">Local trial</span>
          <h1>Ask the research</h1>
          <p>
            Answers come only from the approved research records and cite them. This page exists only on
            the dev server, and each question is billed to your OpenAI key.
          </p>
        </header>

        <form className="cmp-card ask-form" onSubmit={handleSubmit}>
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
            rows={3}
            value={question}
          />
          <div className="ask-form-row">
            <span className="ask-counter" id={counterId}>
              {question.length} / {MAX_RESEARCH_QUESTION_LENGTH} characters. Ctrl+Enter sends.
            </span>
            <div className="ask-actions">
              {pending ? (
                <button className="cmp-button cmp-button--quiet" onClick={() => controller.current?.abort()} type="button">
                  Stop
                </button>
              ) : null}
              <button className="cmp-button" disabled={pending !== null || trimmed.length === 0} type="submit">
                Ask
                <FontAwesomeIcon name="arrow-right" size={14} />
              </button>
            </div>
          </div>
          <div className="ask-examples">
            <span>Try:</span>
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
        </form>

        <p aria-live="polite" className="ask-status" role="status">
          {pending ? "Asking the model. A first question can take a while." : ""}
        </p>

        {entries.length > 0 ? (
          <section aria-label="Answers" className="ask-list">
            <p className="ask-total">
              {entries.length} {entries.length === 1 ? "question" : "questions"} this session, estimated{" "}
              {usd.format(totalCost)} in total.
            </p>
            {entries.map((entry) => <AnswerCard entry={entry} key={entry.id} />)}
          </section>
        ) : null}
      </main>
    </div>
  );
}
