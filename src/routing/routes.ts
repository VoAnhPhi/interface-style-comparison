export const APP_ROUTES = {
  landing: "/",
  explorer: "/styles",
  styleDetail: "/styles/:slug",
  compare: "/compare",
  evolution: "/evolution",
  methodology: "/methodology",
} as const;

export type StyleRoutePath = `/styles/${string}`;

export function getStyleRoute(slug: string): StyleRoutePath {
  return `${APP_ROUTES.explorer}/${encodeURIComponent(slug)}`;
}

/**
 * Builds a Compare URL. Selection and context are serialized by the Compare
 * domain (`serializeCompareQuery`) so the URL has one canonical shape.
 */
export function getCompareRoute(search = ""): string {
  return `${APP_ROUTES.compare}${search}`;
}

/** Links to an Evolution anchor such as a movement or transition id. */
export function getEvolutionRoute(anchorId?: string): string {
  return anchorId
    ? `${APP_ROUTES.evolution}#${encodeURIComponent(anchorId)}`
    : APP_ROUTES.evolution;
}

/** Links to a Methodology definition anchor such as `criterion-usability`. */
export function getMethodologyRoute(anchorId?: string): string {
  return anchorId
    ? `${APP_ROUTES.methodology}#${encodeURIComponent(anchorId)}`
    : APP_ROUTES.methodology;
}
