/*
 * OpenAI Standard-tier prices for the trial's cost estimate, in USD per 1M tokens.
 * Checked 2026-12-04 on developers.openai.com/api/docs/pricing and the model page.
 * Prices change: re-check them before quoting a total.
 */

type Price = {
  input: number;
  cachedInput: number;
  /** Writing the 30-minute prompt cache. */
  cacheWrite: number;
  output: number;
};

const PRICES: Readonly<Record<string, Price>> = {
  "gpt-6-luna": { input: 0.1, cachedInput: 0.01, cacheWrite: 0.125, output: 0.5 },
};

/** Above this many input tokens the whole request costs 2x on input and cache, 1.5x on output. */
const LONG_CONTEXT_INPUT_TOKENS = 272_000;

export type TokenUsage = {
  /** All input tokens, cached and cache-written ones included. */
  inputTokens: number;
  cachedInputTokens: number;
  cacheWriteTokens: number;
  /** Visible output plus reasoning. */
  outputTokens: number;
};

/** Null when the model has no price here, so the page never shows a made-up number. */
export function estimateCostUsd(model: string, usage: TokenUsage): number | null {
  const price = PRICES[model];
  if (!price) return null;

  const long = usage.inputTokens > LONG_CONTEXT_INPUT_TOKENS;
  const inputScale = long ? 2 : 1;
  const outputScale = long ? 1.5 : 1;
  const uncached = Math.max(0, usage.inputTokens - usage.cachedInputTokens - usage.cacheWriteTokens);

  return (
    uncached * price.input * inputScale +
    usage.cachedInputTokens * price.cachedInput * inputScale +
    usage.cacheWriteTokens * price.cacheWrite * inputScale +
    usage.outputTokens * price.output * outputScale
  ) / 1_000_000;
}
