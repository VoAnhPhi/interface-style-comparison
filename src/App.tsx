import { lazy, Suspense, type ReactNode } from "react";
import { Route, Routes, useLocation } from "react-router";
import { NotFoundPage } from "./components/NotFoundPage";
import { RouteErrorBoundary } from "./components/RouteErrorBoundary";
import { ASK_ROUTE } from "./components/ask/askRoute";
import { APP_ROUTES } from "./routing/routes";
import { useScrollRestoration } from "./routing/scrollRestoration";

// Every route loads its own chunk and styles, so a direct visit only downloads what it shows.
const LandingPage = lazy(() =>
  import("./components/LandingPage").then((module) => ({ default: module.LandingPage })),
);
const ResearchWorkspace = lazy(() => import("./components/workspace/ResearchWorkspace"));
const FinderPage = lazy(() => import("./components/finder/FinderPage"));
const ComparePage = lazy(() => import("./components/compare/ComparePage"));
const EvolutionPage = lazy(() => import("./components/evolution/EvolutionPage"));
const MethodologyPage = lazy(() => import("./components/methodology/MethodologyPage"));
// The local AI trial exists only on the dev server; the build folds this to null and drops the chunk.
const AskPage = import.meta.env.DEV ? lazy(() => import("./components/ask/AskPage")) : null;

function LazyRoute({ children, quiet = false }: { children: ReactNode; quiet?: boolean }) {
  const fallback = quiet
    ? <div className="route-loading" aria-hidden="true" />
    : <div className="route-loading" role="status">Loading research view...</div>;

  return <Suspense fallback={fallback}>{children}</Suspense>;
}

function App() {
  const { pathname } = useLocation();

  useScrollRestoration();

  return (
    <RouteErrorBoundary resetKey={pathname}>
      <Routes>
        <Route path={APP_ROUTES.landing} element={<LazyRoute quiet><LandingPage /></LazyRoute>} />
        <Route path={APP_ROUTES.explorer} element={<LazyRoute><ResearchWorkspace /></LazyRoute>} />
        <Route path={APP_ROUTES.styleDetail} element={<LazyRoute><ResearchWorkspace /></LazyRoute>} />
        <Route path={APP_ROUTES.finder} element={<LazyRoute><FinderPage /></LazyRoute>} />
        <Route path={APP_ROUTES.compare} element={<LazyRoute><ComparePage /></LazyRoute>} />
        <Route path={APP_ROUTES.evolution} element={<LazyRoute><EvolutionPage /></LazyRoute>} />
        <Route path={APP_ROUTES.methodology} element={<LazyRoute><MethodologyPage /></LazyRoute>} />
        {AskPage ? <Route path={ASK_ROUTE} element={<LazyRoute><AskPage /></LazyRoute>} /> : null}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </RouteErrorBoundary>
  );
}

export default App;
