import { Component, type ErrorInfo, type ReactNode } from "react";
import { APP_ROUTES } from "../routing/routes";

const CHUNK_RELOAD_KEY = "route-chunk-reload-at";
const CHUNK_RELOAD_WINDOW_MS = 30_000;

/** A lazy route chunk that no longer exists (network failure or a redeploy that removed old hashed files). */
function isChunkLoadError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error);

  return /Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module|Unable to preload CSS/i
    .test(message);
}

/** Reloads once for a missing chunk; a second failure inside the window shows the error screen instead of looping. */
function reloadOnceForChunkError(): boolean {
  try {
    const last = Number(window.sessionStorage.getItem(CHUNK_RELOAD_KEY) ?? 0);

    if (Date.now() - last < CHUNK_RELOAD_WINDOW_MS) {
      return false;
    }

    window.sessionStorage.setItem(CHUNK_RELOAD_KEY, String(Date.now()));
  } catch {
    return false;
  }

  window.location.reload();
  return true;
}

type RouteErrorBoundaryProps = {
  children: ReactNode;
  /** A change (the pathname) clears a caught error without remounting the routes. */
  resetKey: string;
};

type RouteErrorBoundaryState = {
  error: unknown;
};

/**
 * Keeps one failing route from blanking the whole app. Navigating to another
 * path clears the error, so the next route renders normally.
 */
export class RouteErrorBoundary extends Component<RouteErrorBoundaryProps, RouteErrorBoundaryState> {
  state: RouteErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: unknown): RouteErrorBoundaryState {
    return { error };
  }

  componentDidUpdate(previousProps: RouteErrorBoundaryProps) {
    if (previousProps.resetKey !== this.props.resetKey && this.state.error !== null) {
      this.setState({ error: null });
    }
  }

  componentDidCatch(error: unknown, info: ErrorInfo) {
    if (isChunkLoadError(error) && reloadOnceForChunkError()) {
      return;
    }

    console.error("Route failed to render", error, info.componentStack);
  }

  render() {
    if (this.state.error === null) {
      return this.props.children;
    }

    return (
      <main className="route-error" id="main">
        <div className="route-error-panel" role="alert">
          <h1>This research view could not load.</h1>
          <p>
            {isChunkLoadError(this.state.error)
              ? "Part of the app could not be downloaded. Check the connection and try again."
              : "Something went wrong while showing this page. Try again, or return to the start."}
          </p>
          <div className="route-error-actions">
            <button onClick={() => window.location.reload()} type="button">
              Reload page
            </button>
            <a href={APP_ROUTES.landing}>Go to the start page</a>
          </div>
        </div>
      </main>
    );
  }
}
