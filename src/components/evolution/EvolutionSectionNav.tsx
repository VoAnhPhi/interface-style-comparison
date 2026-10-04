import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { EVOLUTION_SECTION_IDS } from "../../domain/research";
import { getEvolutionRoute } from "../../routing/routes";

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

    const crossing = new Set<string>();
    let observer: IntersectionObserver | null = null;

    const observe = () => {
      observer?.disconnect();
      crossing.clear();

      // `scroll-margin-top` already holds the header, the bar, and the gap below them.
      const line = Math.round(parseFloat(getComputedStyle(sections[0]).scrollMarginTop) || 0) + 1;
      const below = Math.max(0, window.innerHeight - line - 1);

      observer = new IntersectionObserver((entries) => {
        entries.forEach(({ isIntersecting, target }) => {
          if (isIntersecting) {
            crossing.add(target.id);
          } else {
            crossing.delete(target.id);
          }
        });
        setCurrentId(sections.find(({ id }) => crossing.has(id))?.id ?? null);
      }, { rootMargin: `-${line}px 0px -${below}px 0px` });

      sections.forEach((section) => observer?.observe(section));
    };

    observe();
    window.addEventListener("resize", observe);

    return () => {
      window.removeEventListener("resize", observe);
      observer?.disconnect();
    };
  }, []);

  return currentId;
}

/**
 * Compact bar that keeps the five sections one tap away on small screens,
 * where the page runs to dozens of screens. It sits after the hero, sticks
 * under the shared site header, and is hidden on wider screens.
 */
export function EvolutionSectionNav() {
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
    <nav aria-label="On this page" className="evo-section-nav">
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
  );
}
