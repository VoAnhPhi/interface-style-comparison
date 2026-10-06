import { Link } from "react-router";
import { APP_ROUTES } from "../../routing/routes";
import { FontAwesomeIcon } from "../icons/FontAwesomeIcon";
import type { ResearchIndexEntry } from "./landingData";

type LandingFactsProps = {
  index: readonly ResearchIndexEntry[];
  compareHref: string;
};

/** Catalog sizes (never scores) and the three routes that go deeper than the landing. */
export function LandingFacts({ index, compareHref }: LandingFactsProps) {
  const links = [
    { to: compareHref, label: "Compare styles" },
    { to: APP_ROUTES.evolution, label: "Trace the history" },
    { to: APP_ROUTES.methodology, label: "How styles are judged" },
  ];

  return (
    <section aria-label="Research scope" className="landing-facts">
      <ul className="landing-stats" role="list">
        {index.map(({ label, value }) => (
          <li key={label}>
            <strong>{value}</strong>
            <span>{label}</span>
          </li>
        ))}
      </ul>
      <nav aria-label="Go deeper" className="landing-facts-links">
        {links.map((link) => (
          <Link key={link.label} to={link.to}>
            {link.label} <FontAwesomeIcon name="arrow-right" size={14} />
          </Link>
        ))}
      </nav>
    </section>
  );
}
