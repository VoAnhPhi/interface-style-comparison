import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { EVOLUTION_SECTION_IDS } from "../../domain/research";
import { getEvolutionRoute } from "../../routing/routes";
import { ExpandAllButton } from "../research/Disclosure";

const SECTIONS = [
  { id: EVOLUTION_SECTION_IDS.timeline, label: "Timeline" },
  { id: EVOLUTION_SECTION_IDS.transitions, label: "Transitions" },
  { id: EVOLUTION_SECTION_IDS.relationshipMap, label: "Map" },
  { id: EVOLUTION_SECTION_IDS.taxonomy, label: "Taxonomy" },
  { id: EVOLUTION_SECTION_IDS.sources, label: "Sources" },
] as const;

/**
 * The section that crosses the line where anchors land, just below the sticky
 * header and bar. The sections follow one another, so at most one crosses it;
 * none does while the reader is still in the hero.
 */
function useCurrentSection(): string | null {
  const [currentId, setCurrentId] = useState<string | null>(null);

  useEffect(() => {
    const sections = SECTIONS
      .map(({ id }) => document.getElementById(id))
      .filter((section): section is HTMLElement => section !== null);

    if (sections.length === 0) {
      return undefined;
    }

    let frame = 0;
    const pick = () => {
      frame = 0;
      // `scroll-margin-top` holds the header, the bar, and the gap below them. It is read on
      // every pick because those heights are measured and published after the first layout.
      const line = (parseFloat(getComputedStyle(sections[0]).scrollMarginTop) || 0) + 1;
      const crossing = sections.find((section) => {
        const { top, bottom } = section.getBoundingClientRect();
        return top <= line && bottom > line;
      });

      setCurrentId(crossing?.id ?? null);
    };
    const schedulePick = () => {
      if (frame === 0) frame = window.requestAnimationFrame(pick);
    };

    pick();
    window.addEventListener("scroll", schedulePick, { passive: true });
    window.addEventListener("resize", schedulePick);

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedulePick);
      window.removeEventListener("resize", schedulePick);
    };
  }, []);

  return currentId;
}

/**
 * Compact bar that keeps the five sections one tap away across a page that
 * runs to dozens of screens. It sits after the hero and sticks under the
 * shared site header at every width. Its Expand all button opens every
 * disclosure in `groupId`, for reading straight through or searching the page.
 */
export function EvolutionSectionNav({ groupId }: { groupId: string }) {
  const currentId = useCurrentSection();
  const listRef = useRef<HTMLOListElement>(null);

  // On the narrowest screens the bar scrolls sideways: keep the current link in view.
  // Only the bar scrolls, never the page, so a smooth anchor jump is not interrupted.
  useEffect(() => {
    const list = listRef.current;
    const link = currentId ? list?.querySelector<HTMLElement>(`[data-section="${currentId}"]`) : null;

    if (list && link && list.scrollWidth > list.clientWidth) {
      list.scrollLeft = link.offsetLeft - (list.clientWidth - link.offsetWidth) / 2;
    }
  }, [currentId]);

  return (
    <div className="evo-section-nav">
      <nav aria-label="On this page" className="evo-section-nav-links">
        <ol className="evo-section-nav-list" ref={listRef}>
          {SECTIONS.map(({ id, label }) => (
            <li key={id}>
              <Link
                aria-current={currentId === id ? "location" : undefined}
                data-section={id}
                to={getEvolutionRoute(id)}
              >
                {label}
              </Link>
            </li>
          ))}
        </ol>
      </nav>
      <ExpandAllButton className="evo-expand-all" groupId={groupId} />
    </div>
  );
}
