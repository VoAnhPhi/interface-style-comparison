import { lazy, Suspense, useLayoutEffect, useRef, type ReactNode } from "react";
import { Route, Routes, useLocation, useNavigationType } from "react-router";
import { NotFoundPage } from "./components/NotFoundPage";
import { RouteErrorBoundary } from "./components/RouteErrorBoundary";
import { APP_ROUTES } from "./routing/routes";

// Every route loads its own chunk and styles, so a direct visit only downloads what it shows.
const LandingPage = lazy(() =>
  import("./components/LandingPage").then((module) => ({ default: module.LandingPage })),
);
const ResearchWorkspace = lazy(() => import("./components/workspace/ResearchWorkspace"));
const ComparePage = lazy(() => import("./components/compare/ComparePage"));
const EvolutionPage = lazy(() => import("./components/evolution/EvolutionPage"));
const MethodologyPage = lazy(() => import("./components/methodology/MethodologyPage"));

function LazyRoute({ children, quiet = false }: { children: ReactNode; quiet?: boolean }) {
  const fallback = quiet
    ? <div className="route-loading" aria-hidden="true" />
    : <div className="route-loading" role="status">Loading research view...</div>;

  return <Suspense fallback={fallback}>{children}</Suspense>;
}

/**
 * A page opened by a link starts at its top. Back and forward keep the
 * position the browser restores, and fragment links are handled by the page.
 */
function useRouteScrollReset(pathname: string, hash: string) {
  const navigationType = useNavigationType();
  const previousPathname = useRef(pathname);

  useLayoutEffect(() => {
    if (previousPathname.current === pathname) return;
    previousPathname.current = pathname;

    if (navigationType !== "POP" && !hash) {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }
  }, [hash, navigationType, pathname]);
}

function App() {
  const { hash, pathname } = useLocation();

  useRouteScrollReset(pathname, hash);

  return (
    <RouteErrorBoundary resetKey={pathname}>
      <Routes>
        <Route path={APP_ROUTES.landing} element={<LazyRoute quiet><LandingPage /></LazyRoute>} />
        <Route path={APP_ROUTES.explorer} element={<LazyRoute><ResearchWorkspace /></LazyRoute>} />
        <Route path={APP_ROUTES.styleDetail} element={<LazyRoute><ResearchWorkspace /></LazyRoute>} />
        <Route path={APP_ROUTES.compare} element={<LazyRoute><ComparePage /></LazyRoute>} />
        <Route path={APP_ROUTES.evolution} element={<LazyRoute><EvolutionPage /></LazyRoute>} />
        <Route path={APP_ROUTES.methodology} element={<LazyRoute><MethodologyPage /></LazyRoute>} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </RouteErrorBoundary>
  );
}

export default App;
