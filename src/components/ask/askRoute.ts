/*
 * The local AI trial's address (S3-AI-002). Every link to it is rendered only
 * when `import.meta.env.DEV` is true, at the call site, so the production
 * build folds the branch away with its strings.
 */

export const ASK_ROUTE = "/ask";

/** The search key that carries a question into the page; the page fills the field, it never sends on its own. */
export const ASK_QUESTION_PARAM = "q";

export function getAskRoute(question?: string): string {
  return question ? `${ASK_ROUTE}?${new URLSearchParams({ [ASK_QUESTION_PARAM]: question })}` : ASK_ROUTE;
}
