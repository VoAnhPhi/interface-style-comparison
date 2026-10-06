/**
 * The no-score guard for research text. The research contract test and the AI
 * answer validation read the same patterns, so the dataset and model output
 * are held to one rule.
 */

// Score phrasing only: contrast ratios (4.5:1), standard versions (WCAG 2.2), and
// token values ("an 8% hover layer") are legitimate research text.
export const SCORE_PATTERNS: readonly RegExp[] = [
  /\b\d+(?:\.\d+)?\s*(?:\/|out of)\s*(?:5|10|100)\b/i,
  /\b(?:scores?|scored|scoring|ratings?|rated)\b/i,
  /\b\d+(?:\.\d+)?\s*%\s*(?:fit|match|suitab\w*|quality|usab\w*|accessib\w*|confiden\w*|better|worse)\b/i,
  /\b(?:fit|match|suitability|quality|usability|accessibility|confidence)\s*(?:of|at|is|:)?\s*\d+(?:\.\d+)?\s*%/i,
  /\b\d+\.\d+\s*(?:stars?|points?)\b/i,
];

export function containsScorePhrasing(text: string): boolean {
  return SCORE_PATTERNS.some((pattern) => pattern.test(text));
}
