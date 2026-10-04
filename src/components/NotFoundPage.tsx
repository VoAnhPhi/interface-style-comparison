import { Link, useLocation } from "react-router";
import { APP_ROUTES } from "../routing/routes";
import { useDocumentTitle } from "../routing/useDocumentTitle";
import { FontAwesomeIcon } from "./icons/FontAwesomeIcon";
import { SkipLink } from "./SiteHeader";
import "../styles/not-found.css";

export function NotFoundPage() {
  const location = useLocation();
  useDocumentTitle("Not found");
  const requestedPath = `${location.pathname}${location.search}`;

  return (
    <div className="not-found-page">
      <div className="not-found-workspace">
        <header className="not-found-topbar">
          <SkipLink />
          <Link className="not-found-brand" to={APP_ROUTES.landing}>
            <span aria-hidden="true">UI</span>
            <strong>Interface Style Research</strong>
          </Link>
          <p className="not-found-workspace-status">
            <span aria-hidden="true" />
            Research workspace
          </p>
        </header>

        <main id="main">
        <section className="not-found-main-grid" aria-labelledby="not-found-title">
          <div className="not-found-copy">
            <p className="not-found-route-label">
              <span>Route</span>
              <span aria-hidden="true">/</span>
              <strong>Not found</strong>
            </p>
            <p className="not-found-code">404</p>
            <h1 id="not-found-title">This research path does not exist.</h1>
            <p className="not-found-description">
              We could not find the path you are looking for. It may have been
              moved, renamed, or removed.
            </p>

            <div className="not-found-requested-path">
              <span>Requested path</span>
              <code>{requestedPath}</code>
            </div>

            <div className="not-found-actions">
              <Link className="not-found-primary-action" to={APP_ROUTES.landing}>
                <FontAwesomeIcon name="arrow-left" size={14} />
                Return home
              </Link>
              <Link className="not-found-secondary-action" to={APP_ROUTES.explorer}>
                <FontAwesomeIcon name="magnifying-glass" size={14} />
                Browse style catalog
              </Link>
            </div>
          </div>

          <div
            aria-label="Research path resolution diagram"
            className="not-found-route-map"
            role="img"
          >
            <div className="not-found-route-map-header">
              <div>
                <span>Path resolution</span>
                <strong>Research route map</strong>
              </div>
              <FontAwesomeIcon name="code-branch" size={17} />
            </div>
            <div className="not-found-route-graph" aria-hidden="true">
              <span className="not-found-graph-line is-vertical" />
              <span className="not-found-graph-line is-bar" />
              <span className="not-found-graph-line is-drop is-drop-1" />
              <span className="not-found-graph-line is-drop is-drop-2" />
              <span className="not-found-graph-line is-drop is-drop-3" />
              <span className="not-found-graph-line is-drop is-drop-4" />
              <span className="not-found-graph-line is-branch-unknown" />
              <span className="not-found-route-node is-root">
                <span className="not-found-route-dot">
                  <FontAwesomeIcon name="magnifying-glass" size={15} />
                </span>
                <b>Research home</b>
              </span>
              <span className="not-found-route-node is-section is-section-1">
                <span className="not-found-route-dot" />
                <b>Styles</b>
              </span>
              <span className="not-found-route-node is-section is-section-2">
                <span className="not-found-route-dot" />
                <b>Compare</b>
              </span>
              <span className="not-found-route-node is-section is-section-3">
                <span className="not-found-route-dot" />
                <b>Evolution</b>
              </span>
              <span className="not-found-route-node is-section is-section-4">
                <span className="not-found-route-dot" />
                <b>Methodology</b>
              </span>
              <span className="not-found-route-node is-unknown">
                <span className="not-found-route-dot">
                  <FontAwesomeIcon name="circle-exclamation" size={15} />
                </span>
                <b>Unknown path</b>
              </span>
            </div>
            <p className="not-found-route-map-note">
              <FontAwesomeIcon name="circle-exclamation" size={14} />
              The catalog is the fastest way to find a valid research direction.
            </p>
          </div>
        </section>

        <aside className="not-found-help-strip">
          <span className="not-found-help-icon" aria-hidden="true">
            <FontAwesomeIcon name="magnifying-glass" size={16} />
          </span>
          <div>
            <strong>Need help finding something?</strong>
            <p>Browse the catalog to continue your research.</p>
          </div>
          <Link to={APP_ROUTES.explorer}>
            Open catalog <FontAwesomeIcon name="arrow-right" size={12} />
          </Link>
        </aside>
        </main>
      </div>
    </div>
  );
}
