import type { CSSProperties } from "react";
import { Link } from "react-router";
import { APP_ROUTES } from "../../routing/routes";
import { FontAwesomeIcon } from "../icons/FontAwesomeIcon";
import type { HistoryTeaser } from "./landingData";

export function LandingHistory({ history }: { history: HistoryTeaser }) {
  const timelineStyle = { "--timeline-count": history.items.length } as CSSProperties;

  return (
    <section aria-labelledby="landing-history-title" className="landing-history landing-section" id="history">
      <header className="landing-section-heading">
        <p className="landing-eyebrow" data-reveal>Visual history</p>
        <h2 data-reveal id="landing-history-title">{history.title}</h2>
        <p data-reveal>
          Follow how interface aesthetics evolved, reacted to earlier movements, and adapted to new devices.
        </p>
      </header>

      <div className="landing-timeline" style={timelineStyle}>
        <span aria-hidden="true" className="landing-timeline-rail" />
        <span aria-hidden="true" className="landing-timeline-progress" />
        <ol className="landing-timeline-list" role="list">
          {history.items.map((item) => (
            <li key={item.id}>
              <Link className="landing-timeline-link" to={item.href}>
                <span className="landing-timeline-media">
                  {item.image ? (
                    <img
                      alt=""
                      decoding="async"
                      height={item.image.height}
                      loading="lazy"
                      src={item.image.src}
                      width={item.image.width}
                    />
                  ) : (
                    <FontAwesomeIcon name="clock-rotate-left" size={28} />
                  )}
                </span>
                <small>{item.periodLabel}</small>
                <strong>{item.name}</strong>
              </Link>
            </li>
          ))}
        </ol>
      </div>

      <Link className="landing-text-action" data-reveal to={APP_ROUTES.evolution}>
        Explore visual history <FontAwesomeIcon name="arrow-right" size={13} />
      </Link>
    </section>
  );
}
