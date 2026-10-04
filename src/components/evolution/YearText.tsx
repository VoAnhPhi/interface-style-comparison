import type { ReactNode } from "react";

/**
 * A year or year range as written in the research copy: "2013", "2010s",
 * "mid-2010", "early-2010s", "2004-2013", "2000s-2013", "Mid-2010s+", or an
 * ISO date such as "2026-10-04".
 */
const YEAR_TOKEN = /\b(?:(?:early|mid|late)-)?\d{4}s?(?:[-–](?:(?:early|mid|late)-)?\d{2,4}s?)*\+?(?!\d)/gi;

/**
 * Renders research prose with every year token kept on one line, so a range
 * such as "2004-2013" or "early-2010s" never breaks at its hyphen.
 */
export function YearText({ text }: { text: string }) {
  const parts: ReactNode[] = [];
  let cursor = 0;

  for (const match of text.matchAll(YEAR_TOKEN)) {
    const start = match.index;

    if (start > cursor) {
      parts.push(text.slice(cursor, start));
    }

    parts.push(
      <span className="evo-nowrap" key={start}>
        {match[0]}
      </span>,
    );
    cursor = start + match[0].length;
  }

  if (cursor === 0) {
    return text;
  }

  if (cursor < text.length) {
    parts.push(text.slice(cursor));
  }

  return <>{parts}</>;
}
