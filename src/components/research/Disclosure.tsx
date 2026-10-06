import { useEffect, useRef, useState, type ReactNode, type SyntheticEvent } from "react";
import { useRememberedOpen } from "../../routing/disclosureMemory";
import { FontAwesomeIcon } from "../icons/FontAwesomeIcon";
import "../../styles/disclosure.css";

function joinClassNames(...names: (string | false | undefined)[]) {
  return names.filter(Boolean).join(" ");
}

type DisclosureProps = {
  /** Plain text and badges only: never a link or a button, which a summary cannot hold. */
  summary: ReactNode;
  /**
   * Accessible name of the summary when a short visible summary repeats on
   * every row ("Notes", "Why"). It starts with the visible text, so speech
   * input still matches it, and names the row it belongs to.
   */
  summaryLabel?: string;
  children: ReactNode;
  /** Remembers the open state per history entry (see useRememberedOpen). */
  memoryKey?: string;
  /** Opens when a deep link targets the [data-in-page-target] element that owns it (see revealInPageTarget). */
  openOnTarget?: boolean;
  defaultOpen?: boolean;
  className?: string;
  onToggle?: (open: boolean) => void;
};

/**
 * A native <details> row: summary first, the rest one keyboard press away.
 * The element stays uncontrolled: its open attribute is set once, from the
 * remembered state, so the browser, Expand all, find in page, and deep links
 * can all open it without React closing it again. Only a change of the
 * remembered state itself (Back or Forward to an entry left in the other
 * state) is written to the element. Keep anchor ids on an always-visible
 * wrapper, never inside the closed body.
 */
export function Disclosure({
  summary,
  summaryLabel,
  children,
  memoryKey,
  openOnTarget = false,
  defaultOpen = false,
  className,
  onToggle,
}: DisclosureProps) {
  const [open, setOpen] = useRememberedOpen(memoryKey, defaultOpen);
  const [initialOpen] = useState(open);
  const detailsRef = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const details = detailsRef.current;
    if (details && details.open !== open) details.open = open;
  }, [open]);

  const handleToggle = (event: SyntheticEvent<HTMLDetailsElement>) => {
    const next = event.currentTarget.open;
    // The browser also fires toggle when a details is inserted open.
    if (next === open) return;

    setOpen(next);
    onToggle?.(next);
  };

  return (
    <details
      className={joinClassNames("disclosure", className)}
      data-open-on-target={openOnTarget ? "" : undefined}
      onToggle={handleToggle}
      open={initialOpen}
      ref={detailsRef}
    >
      <summary aria-label={summaryLabel} className="disclosure-summary">
        <span className="disclosure-summary-content">{summary}</span>
        <FontAwesomeIcon className="disclosure-chevron" name="chevron-down" size={14} />
      </summary>
      <div className="disclosure-body">{children}</div>
    </details>
  );
}

function getGroupDetails(groupId: string): HTMLDetailsElement[] {
  return Array.from(document.getElementById(groupId)?.querySelectorAll("details") ?? []);
}

/**
 * One print policy for every page: printing opens each closed disclosure in
 * the page content and closes them again after, so collapsed research text
 * still reaches paper. Rows that collapse with the hidden attribute instead
 * (Compare's reasons) are shown by their print styles.
 */
let openedForPrint: HTMLDetailsElement[] = [];

window.addEventListener("beforeprint", () => {
  openedForPrint = Array.from(document.querySelectorAll<HTMLDetailsElement>("main details:not([open])"));
  openedForPrint.forEach((details) => {
    details.open = true;
  });
});

window.addEventListener("afterprint", () => {
  openedForPrint.forEach((details) => {
    details.open = false;
  });
  openedForPrint = [];
});

/** Wraps a set of disclosures that one ExpandAllButton controls. */
export function DisclosureGroup({ id, children, className }: { id: string; children: ReactNode; className?: string }) {
  return (
    <div className={joinClassNames("disclosure-group", className)} id={id}>
      {children}
    </div>
  );
}

/**
 * Opens or closes every disclosure in a DisclosureGroup. The visible label
 * says what a press does, so the button carries no pressed or expanded state.
 */
export function ExpandAllButton({ groupId, className }: { groupId: string; className?: string }) {
  const [allOpen, setAllOpen] = useState(false);

  useEffect(() => {
    const group = document.getElementById(groupId);
    if (!group) return;

    const sync = () => {
      const details = getGroupDetails(groupId);
      setAllOpen(details.length > 0 && details.every((item) => item.open));
    };

    sync();
    // toggle does not bubble; listen in the capture phase.
    group.addEventListener("toggle", sync, true);

    return () => group.removeEventListener("toggle", sync, true);
  }, [groupId]);

  const handleClick = () => {
    const nextOpen = !allOpen;

    getGroupDetails(groupId).forEach((details) => {
      details.open = nextOpen;
    });
    setAllOpen(nextOpen);
  };

  return (
    <button
      aria-controls={groupId}
      className={joinClassNames("disclosure-expand-all", className)}
      onClick={handleClick}
      type="button"
    >
      <FontAwesomeIcon name={allOpen ? "minus" : "plus"} size={12} />
      <span>{allOpen ? "Collapse all" : "Expand all"}</span>
    </button>
  );
}
