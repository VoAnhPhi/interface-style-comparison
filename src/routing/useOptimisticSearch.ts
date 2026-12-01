import { startTransition, useOptimistic } from "react";
import { parsePath, useLocation, useNavigate, type NavigateOptions } from "react-router";

/**
 * The page's query string, including a change the router has not rendered yet.
 *
 * The router applies every navigation in a transition, so `useLocation` can lag behind
 * a click. A second quick click that starts from `location.search` would overwrite the
 * first one. `search` shows the requested query at once; when the navigation has
 * rendered, or another one such as Back replaces it, `location.search` decides again.
 */
export function useOptimisticSearch() {
  const location = useLocation();
  const navigate = useNavigate();
  const [search, setOptimisticSearch] = useOptimistic(location.search);

  /** Navigates within the page. `to` is the page's own route with its new query. */
  const navigateSearch = (to: string, options?: NavigateOptions) => {
    startTransition(() => {
      setOptimisticSearch(parsePath(to).search ?? "");
      navigate(to, options);
    });
  };

  return { search, navigateSearch };
}
