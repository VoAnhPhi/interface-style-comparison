import {
  useEffect,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type RefObject,
} from "react";
import { METHODOLOGY_SECTIONS } from "../../domain/research";
import { FontAwesomeIcon } from "../icons/FontAwesomeIcon";
import { ExpandAllButton } from "../research/Disclosure";
import { formatSectionIndex } from "./methodologyTarget";

function ContentsList({ activeId }: { activeId: string | null }) {
  return (
    <ol className="methodology-toc-list" role="list">
      {METHODOLOGY_SECTIONS.map((section, index) => (
        <li key={section.id}>
          <a
            aria-current={section.id === activeId ? "location" : undefined}
            href={`#${section.id}`}
          >
            <span aria-hidden="true" className="methodology-toc-index">
              {formatSectionIndex(index)}
            </span>
            <span>{section.title}</span>
          </a>
        </li>
      ))}
    </ol>
  );
}

type MethodologyContentsProps = {
  activeId: string | null;
  mobileContentsRef: RefObject<HTMLDetailsElement | null>;
  /** The DisclosureGroup holding every definition, opened at once by Expand all. */
  disclosureGroupId: string;
};

/**
 * Desktop: a sticky table of contents beside the article. Below 1024px: a
 * sticky, collapsible bar that names the current section and closes after a
 * section is chosen, on Escape, or on a tap outside it. Both start with one
 * Expand all button, so a reader can open every definition for find in page
 * instead of tabbing through them; the section links stay the way to jump.
 */
export function MethodologyContents({ activeId, mobileContentsRef, disclosureGroupId }: MethodologyContentsProps) {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const activeSection = METHODOLOGY_SECTIONS.find(({ id }) => id === activeId);

  const closeMobileContents = (restoreFocus: boolean) => {
    const details = mobileContentsRef.current;

    if (!details?.open) {
      return;
    }

    details.open = false;

    if (restoreFocus) {
      details.querySelector("summary")?.focus();
    }
  };

  useEffect(() => {
    if (!isMobileOpen) {
      return undefined;
    }

    const handlePointerDown = (event: PointerEvent) => {
      const details = mobileContentsRef.current;

      if (details && event.target instanceof Node && !details.contains(event.target)) {
        details.open = false;
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);

    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [isMobileOpen, mobileContentsRef]);

  const handlePanelClick = (event: ReactMouseEvent<HTMLElement>) => {
    if (event.target instanceof Element && event.target.closest("a")) {
      // Close after the native fragment navigation has started.
      window.requestAnimationFrame(() => closeMobileContents(false));
    }
  };

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDetailsElement>) => {
    if (event.key === "Escape" && mobileContentsRef.current?.open) {
      event.preventDefault();
      closeMobileContents(true);
    }
  };

  return (
    <>
      <nav aria-labelledby="methodology-toc-title" className="methodology-toc">
        <p className="methodology-toc-title" id="methodology-toc-title">
          On this page
        </p>
        <ExpandAllButton className="methodology-expand-all" groupId={disclosureGroupId} />
        <ContentsList activeId={activeId} />
      </nav>

      <details
        className="methodology-toc-mobile"
        onKeyDown={handleKeyDown}
        onToggle={(event) => setIsMobileOpen(event.currentTarget.open)}
        ref={mobileContentsRef}
      >
        <summary>
          <span className="methodology-toc-mobile-text">
            <span className="methodology-toc-mobile-label">On this page</span>{" "}
            <span className="methodology-toc-mobile-current">
              {activeSection ? activeSection.title : "Jump to a section"}
            </span>
          </span>
          <FontAwesomeIcon className="methodology-toc-mobile-icon" name="chevron-down" size={14} />
        </summary>
        <nav
          aria-label="On this page"
          className="methodology-toc-mobile-panel"
          onClick={handlePanelClick}
        >
          <ExpandAllButton className="methodology-expand-all" groupId={disclosureGroupId} />
          <ContentsList activeId={activeId} />
        </nav>
      </details>
    </>
  );
}
