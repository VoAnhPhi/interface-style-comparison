/*
 * One call to the OpenAI Responses API (POST /v1/responses) with a strict JSON
 * schema. Field names follow developers.openai.com/api/docs, read 2026-12-04.
 * Plain fetch keeps the trial free of a new dependency.
 */

const RESPONSES_URL = "https://api.openai.com/v1/responses";
const TIMEOUT_MS = 180_000;
/** OpenAI advises leaving at least 25,000 tokens for reasoning and the answer. */
const MAX_OUTPUT_TOKENS = 25_000;
/** One retry for overload and per-minute limits; billing and request errors are never retried. */
const MAX_ATTEMPTS = 2;
const MAX_RETRY_WAIT_MS = 20_000;

const QUOTA_CODES: ReadonlySet<string> = new Set([
  "insufficient_quota",
  "credit_balance_exhausted",
  "organization_spend_limit_exceeded",
  "project_spend_limit_exceeded",
  "api_key_spend_limit_exceeded",
  "organization_usage_limit_exceeded",
]);

export type ReasoningEffort = "none" | "low" | "medium" | "high" | "xhigh" | "max";

export type StructuredCall = {
  apiKey: string;
  model: string;
  effort: ReasoningEffort;
  /** Stable for every request, so the prompt cache can reuse it. */
  instructions: string;
  userMessage: string;
  schemaName: string;
  schema: unknown;
};

export type CallUsage = {
  inputTokens: number;
  cachedInputTokens: number;
  cacheWriteTokens: number;
  outputTokens: number;
  reasoningTokens: number;
};

export type CallFailure =
  | "auth"
  | "rate-limited"
  | "quota"
  | "provider-error"
  | "unavailable"
  | "refused"
  | "incomplete"
  | "invalid-response";

export type CallResult =
  | { ok: true; value: unknown; usage: CallUsage }
  | { ok: false; failure: CallFailure; message: string; usage?: CallUsage };

type ResponsesBody = {
  status?: string;
  incomplete_details?: { reason?: string } | null;
  output?: Array<{
    type?: string;
    content?: Array<{ type?: string; text?: string; refusal?: string }>;
  }>;
  usage?: {
    input_tokens?: number;
    input_tokens_details?: { cached_tokens?: number; cache_write_tokens?: number };
    output_tokens?: number;
    output_tokens_details?: { reasoning_tokens?: number };
  };
  error?: { message?: string; code?: string | null; type?: string } | null;
};

const NO_USAGE: CallUsage = { inputTokens: 0, cachedInputTokens: 0, cacheWriteTokens: 0, outputTokens: 0, reasoningTokens: 0 };

function readUsage(body: ResponsesBody): CallUsage | undefined {
  const usage = body.usage;
  if (!usage) return undefined;

  return {
    inputTokens: usage.input_tokens ?? 0,
    cachedInputTokens: usage.input_tokens_details?.cached_tokens ?? 0,
    cacheWriteTokens: usage.input_tokens_details?.cache_write_tokens ?? 0,
    outputTokens: usage.output_tokens ?? 0,
    reasoningTokens: usage.output_tokens_details?.reasoning_tokens ?? 0,
  };
}

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Retry-After is a minimum; without it, a short backoff with jitter. */
function retryDelay(response: Response): number {
  const seconds = Number(response.headers.get("retry-after"));
  const base = Number.isFinite(seconds) && seconds > 0 ? seconds * 1000 : 2000;
  return Math.min(MAX_RETRY_WAIT_MS, base + Math.random() * 500);
}

function failureFor(status: number, code: string | undefined, type: string | undefined): CallFailure {
  if (status === 401 || status === 403) return "auth";
  if (status === 429) return QUOTA_CODES.has(code ?? "") || type === "insufficient_quota" ? "quota" : "rate-limited";
  if (status >= 500) return "unavailable";
  return "provider-error";
}

export async function callStructured(call: StructuredCall): Promise<CallResult> {
  const request = JSON.stringify({
    model: call.model,
    // The developer message comes first and never changes, so OpenAI's automatic
    // prompt caching can reuse it; only the user message varies.
    input: [
      { role: "developer", content: call.instructions },
      { role: "user", content: call.userMessage },
    ],
    reasoning: { effort: call.effort },
    max_output_tokens: MAX_OUTPUT_TOKENS,
    // Do not keep questions and answers on OpenAI's side for 30 days.
    store: false,
    text: {
      format: { type: "json_schema", name: call.schemaName, strict: true, schema: call.schema },
    },
  });

  for (let attempt = 1; ; attempt += 1) {
    let response: Response;

    try {
      response = await fetch(RESPONSES_URL, {
        method: "POST",
        headers: { Authorization: `Bearer ${call.apiKey}`, "Content-Type": "application/json" },
        body: request,
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
    } catch (error) {
      const timedOut = error instanceof DOMException && error.name === "TimeoutError";
      return {
        ok: false,
        failure: "unavailable",
        message: timedOut ? "OpenAI did not answer within 3 minutes." : "Could not reach OpenAI. Check the network.",
      };
    }

    const body = (await response.json().catch(() => ({}))) as ResponsesBody;

    if (!response.ok) {
      const failure = failureFor(response.status, body.error?.code ?? undefined, body.error?.type);

      if ((failure === "rate-limited" || failure === "unavailable") && attempt < MAX_ATTEMPTS) {
        await wait(retryDelay(response));
        continue;
      }

      return {
        ok: false,
        failure,
        message: `OpenAI ${response.status}${body.error?.code ? ` ${body.error.code}` : ""}: ${body.error?.message ?? response.statusText}`,
      };
    }

    const usage = readUsage(body);

    if (body.status === "incomplete") {
      return {
        ok: false,
        failure: "incomplete",
        message: `The answer was cut off (${body.incomplete_details?.reason ?? "unknown reason"}).`,
        usage,
      };
    }

    const content = body.output?.find((item) => item.type === "message")?.content ?? [];
    const refusal = content.find((part) => part.type === "refusal");
    if (refusal) {
      return { ok: false, failure: "refused", message: `The model declined: ${refusal.refusal ?? ""}`.trim(), usage };
    }

    const text = content.find((part) => part.type === "output_text")?.text;
    if (text === undefined) {
      return { ok: false, failure: "invalid-response", message: "The response held no answer text.", usage };
    }

    try {
      return { ok: true, value: JSON.parse(text), usage: usage ?? NO_USAGE };
    } catch {
      return { ok: false, failure: "invalid-response", message: "The answer was not valid JSON.", usage };
    }
  }
}
