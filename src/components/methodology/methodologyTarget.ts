import { createContext, useContext } from "react";

/** The URL fragment target of /methodology, shared so the matching definition can highlight itself. */
export const MethodologyTargetContext = createContext<string | null>(null);

/**
 * Anchor props for a linkable definition. `:target` alone is not enough: a
 * deep link resolves before this lazy route renders, and router navigations
 * never update `:target`, so the highlight also follows the fragment state.
 */
export function useAnchorTarget(anchorId: string) {
  const targetId = useContext(MethodologyTargetContext);
  const isTargeted = targetId === anchorId;

  return {
    isTargeted,
    anchorProps: {
      id: anchorId,
      "data-targeted": isTargeted ? "true" : undefined,
    },
  };
}

/** Two-digit section number used by the table of contents and section headings. */
export function formatSectionIndex(index: number) {
  return String(index + 1).padStart(2, "0");
}
