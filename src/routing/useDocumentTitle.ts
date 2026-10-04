import { useEffect } from "react";

export const SITE_NAME = "Interface Style Research";

/** "<Page> - Interface Style Research", or the site name alone for the home page. */
export function formatDocumentTitle(page?: string): string {
  return page ? `${page} - ${SITE_NAME}` : SITE_NAME;
}

/** Sets the route title and restores the previous one when the route unmounts. */
export function useDocumentTitle(page?: string) {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = formatDocumentTitle(page);

    return () => {
      document.title = previousTitle;
    };
  }, [page]);
}
