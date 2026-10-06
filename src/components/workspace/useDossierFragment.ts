import { useEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router";
import { decodeHashId } from "../../routing/hash";
import { isRestoringDocumentLoad } from "../../routing/scrollRestoration";
import { landOnDossierFragment } from "../dossiers/dossierSectionScroll";

/**
 * A dossier URL with a fragment (/styles/glassmorphism#normalized-glassmorphism-product-fit)
 * lands on that section on a direct load and on a link that pushes or replaces
 * the entry. Back, forward, and reload keep the position the app restores.
 * In-page links never write a fragment, so this only serves shared links.
 */
export function useDossierFragment(slug: string | undefined) {
  const { hash, key } = useLocation();
  const navigationType = useNavigationType();
  // The entry this document opened on, read during render so StrictMode's
  // repeated effect run still treats it as the first load.
  const initialKeyRef = useRef(key);

  useEffect(() => {
    const isFirstEntry = key === initialKeyRef.current;
    if (!slug || (isFirstEntry ? isRestoringDocumentLoad() : navigationType === "POP")) return undefined;

    const id = decodeHashId(hash);
    return id ? landOnDossierFragment(id) : undefined;
  }, [hash, key, navigationType, slug]);
}
