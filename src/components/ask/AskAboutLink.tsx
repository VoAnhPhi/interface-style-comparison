import { Link } from "react-router";
import { getAskRoute } from "./askRoute";

type AskAboutLinkProps = {
  /** The question the page opens with, filled in but not sent. */
  question: string;
  children: string;
};

/**
 * A quiet link that opens the local AI trial with a question about what the
 * reader is looking at. Callers render it only under `import.meta.env.DEV`.
 */
export function AskAboutLink({ question, children }: AskAboutLinkProps) {
  return (
    <Link className="ask-about" to={getAskRoute(question)}>
      <span aria-hidden="true" className="ask-about-mark">AI</span>
      {children}
    </Link>
  );
}
