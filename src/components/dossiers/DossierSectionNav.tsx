import { useEffect, useRef, useState, type MouseEvent } from "react";
import type { SectionLink } from "./dossierSections";
import { getPinnedOffset, scrollToDossierSection } from "./dossierSectionScroll";

const SCROLL_KEYS: ReadonlySet<string> = new Set(["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "]);

/**
 * In-page navigation for the dossier: every section, with the one in view
 * marked by aria-current. Links scroll in place and never write a fragment,
 * so back and forward keep the reading position. Focus follows to the
 * section's heading, as it would after a native fragment link.
 */
export function DossierSectionNav({ links }: { links: SectionLink[] }) {
  const [activeId, setActiveId] = useState(links[0]?.id ?? "");
  const navRef = useRef<HTMLElement>(null);
  // A clicked section stays marked while the page scrolls to it, even where the
  // page ends before that section can reach the top.
  const clickedIdRef = useRef<string | null>(null);
  const releaseTimerRef = useRef(0);

  useEffect(() => {
    const sections = links
      .map(({ id }) => document.getElementById(id))
      .filter((element): element is HTMLElement => element !== null);

    if (sections.length === 0) return undefined;

    let frame = 0;
    const pick = () => {
      frame = 0;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;

      // At the end of the page the last section is the one being read, even
      // when it is too short to reach the reading line.
      if (maxScroll > 0 && window.scrollY >= maxScroll - 1) {
        setActiveId(sections[sections.length - 1].id);
        return;
      }

      const band = getPinnedOffset() + 24;
      let current = sections[0];

      for (const section of sections) {
        if (section.getBoundingClientRect().top - band <= 0) current = section;
      }

      setActiveId(current.id);
    };
    const schedulePick = () => {
      if (frame === 0) frame = window.requestAnimationFrame(pick);
    };
    // Layout changes (an opened disclosure, the lazy specimen, a resize) move
    // the sections without a scroll. They never override a section the nav is
    // still scrolling to.
    const scheduleRepick = () => {
      if (clickedIdRef.current === null) schedulePick();
    };
    const handleScroll = () => {
      if (clickedIdRef.current === null) {
        schedulePick();
        return;
      }

      // Release the clicked section once its scroll has settled.
      window.clearTimeout(releaseTimerRef.current);
      releaseTimerRef.current = window.setTimeout(() => {
        clickedIdRef.current = null;
      }, 150);
    };
    // Wheel, touch, and scrolling keys take over from a scroll the nav started.
    const handleUserScroll = () => {
      if (clickedIdRef.current === null) return;
      clickedIdRef.current = null;
      schedulePick();
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (SCROLL_KEYS.has(event.key)) handleUserScroll();
    };

    const panel = navRef.current?.closest<HTMLElement>(".dossier-panel") ?? null;
    const resizeObserver = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(scheduleRepick);

    pick();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", scheduleRepick);
    window.addEventListener("wheel", handleUserScroll, { passive: true });
    window.addEventListener("touchstart", handleUserScroll, { passive: true });
    window.addEventListener("keydown", handleKeyDown);
    // toggle does not bubble; listen in the capture phase.
    panel?.addEventListener("toggle", scheduleRepick, true);
    if (panel) resizeObserver?.observe(panel);

    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(releaseTimerRef.current);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", scheduleRepick);
      window.removeEventListener("wheel", handleUserScroll);
      window.removeEventListener("touchstart", handleUserScroll);
      window.removeEventListener("keydown", handleKeyDown);
      panel?.removeEventListener("toggle", scheduleRepick, true);
      resizeObserver?.disconnect();
    };
  }, [links]);

  // Keep the marked link visible inside the nav's own horizontal scroller. Only
  // the nav scrolls: the page position and the keyboard focus start stay put.
  useEffect(() => {
    const nav = navRef.current;
    const active = nav?.querySelector<HTMLElement>('[aria-current="true"]');
    if (!nav || !active) return;

    const edgeFade = 28;
    const navBox = nav.getBoundingClientRect();
    const linkBox = active.getBoundingClientRect();
    let delta = 0;

    if (linkBox.left < navBox.left + edgeFade) {
      delta = linkBox.left - navBox.left - edgeFade;
    } else if (linkBox.right > navBox.right - edgeFade) {
      delta = linkBox.right - navBox.right + edgeFade;
    }

    if (delta !== 0) {
      // Within the padding of either end, go all the way, so the first and last
      // links rest where they started instead of a few pixels short.
      const maxScroll = nav.scrollWidth - nav.clientWidth;
      const inset = parseFloat(getComputedStyle(nav).paddingLeft) || 0;
      let left = nav.scrollLeft + delta;
      if (left <= inset) left = 0;
      else if (left >= maxScroll - inset) left = maxScroll;

      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      nav.scrollTo({ behavior: reduceMotion ? "auto" : "smooth", left });
    }
  }, [activeId]);

  const handleClick = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    if (!scrollToDossierSection(id)) return;

    event.preventDefault();
    clickedIdRef.current = id;
    // The settle timer starts with the first scroll event, which a busy browser can
    // deliver well after the click; this only covers a click that scrolls nowhere.
    window.clearTimeout(releaseTimerRef.current);
    releaseTimerRef.current = window.setTimeout(() => {
      clickedIdRef.current = null;
    }, 1000);
    setActiveId(id);
  };

  return (
    <nav aria-label="Dossier sections" className="dossier-tabs" ref={navRef}>
      <ol>
        {links.map((link) => (
          <li key={link.id}>
            <a
              aria-current={activeId === link.id ? "true" : undefined}
              href={`#${link.id}`}
              onClick={(event) => handleClick(event, link.id)}
            >
              {link.label}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
