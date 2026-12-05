import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { formatDetailParam, type DetailRef } from "../../../domain/research";
import { FontAwesomeIcon } from "../../icons/FontAwesomeIcon";
import { isPlainLeftClick } from "./clicks";
import type { DetailControls } from "./useDetailParam";
import "../../../styles/detail-panel.css";

/** Wide and tall enough to read the panel beside the page; anything smaller gets the modal sheet (812x375 included). */
const SIDE_PANEL_QUERY = "(min-width: 1100px) and (min-height: 500px)";

function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(() => typeof window !== "undefined" && window.matchMedia(query).matches);

  useEffect(() => {
    const list = window.matchMedia(query);
    const update = () => setMatches(list.matches);
    update();
    list.addEventListener("change", update);
    return () => list.removeEventListener("change", update);
  }, [query]);

  return matches;
}

export type DetailStep = { ref: DetailRef; label: string };

export type DetailView = {
  /** What kind of item this is, above the title. */
  kindLabel: string;
  title: string;
  body: ReactNode;
  previous?: DetailStep;
  next?: DetailStep;
};

/** A real link to another item that switches the panel in place. */
export function DetailLink({
  children,
  className,
  controls,
  detail,
  ...rest
}: {
  children: ReactNode;
  className?: string;
  controls: DetailControls;
  detail: DetailRef;
  "aria-label"?: string;
  title?: string;
}) {
  return (
    <a
      {...rest}
      className={className}
      data-detail-trigger={formatDetailParam(detail)}
      href={controls.hrefFor(detail)}
      onClick={(event) => {
        if (!isPlainLeftClick(event)) return;
        event.preventDefault();
        controls.open(detail);
      }}
    >
      {children}
    </a>
  );
}

/**
 * The one detail surface of a reading page: a side panel beside the page on
 * wide screens (`show()`), a modal sheet on narrow or short ones
 * (`showModal()`). The URL is its only state: Close, Escape and the dialog's
 * own cancel all ask the URL to drop the key, and the element follows.
 * Focus moves to the title on open and returns to the item's trigger, or to
 * whatever opened it, on close.
 */
export function DetailPanel({ controls, view }: { controls: DetailControls; view: DetailView | null }) {
  const { current, close } = controls;
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const isSidePanel = useMediaQuery(SIDE_PANEL_QUERY);
  const isOpen = current !== null && view !== null;
  const lastRef = useRef<DetailRef | null>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  // Set while this component closes the element, so its close event is not read as the reader closing it.
  const closingRef = useRef(false);
  const closeRef = useRef(close);

  useEffect(() => {
    closeRef.current = close;
  }, [close]);

  // Open, close, or switch between side panel and sheet to match the URL and the viewport.
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || typeof dialog.show !== "function") return;

    const shut = () => {
      if (!dialog.open) return;
      closingRef.current = true;
      dialog.close();
      closingRef.current = false;
    };

    if (!isOpen) {
      shut();
      return;
    }

    const wantsModal = !isSidePanel;
    if (dialog.open && dialog.matches(":modal") !== wantsModal) shut();
    if (!dialog.open) {
      // Where the reader was before the panel takes focus: focus goes back there on close.
      const active = document.activeElement;
      if (active instanceof HTMLElement && !dialog.contains(active) && !openerRef.current) openerRef.current = active;
      // The dialog's own focusing steps run on show() and showModal(), late in Firefox;
      // marking the title lets them land where the panel's own focus goes.
      titleRef.current?.setAttribute("autofocus", "");
      if (wantsModal) dialog.showModal();
      else dialog.show();
    }
  }, [isOpen, isSidePanel]);

  // Focus: the title on open and on a switch made from the page; the trigger on close.
  useEffect(() => {
    const dialog = dialogRef.current;

    if (current && isOpen) {
      const active = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      const fromInside = Boolean(active && dialog?.contains(active));

      if (!fromInside) titleRef.current?.focus({ preventScroll: true });
      lastRef.current = current;
      return;
    }

    const last = lastRef.current;
    if (!last) return;
    lastRef.current = null;

    const isVisible = (element: HTMLElement) => (element.checkVisibility ? element.checkVisibility() : element.getClientRects().length > 0);
    // Back to where the reader opened the panel; on a direct visit, to the last item's own
    // trigger (the first one visible: folded read-all blocks hold copies); else the page title.
    const opener = openerRef.current && openerRef.current !== document.body && openerRef.current.isConnected && isVisible(openerRef.current)
      ? openerRef.current
      : null;
    const trigger = Array.from(document.querySelectorAll<HTMLElement>(`[data-detail-trigger="${formatDetailParam(last)}"]`)).find(isVisible);
    const target = opener ?? trigger ?? document.querySelector<HTMLElement>("h1");
    // The reader may have read on while the panel was open: focus without moving the page.
    target?.focus({ preventScroll: true });
    openerRef.current = null;
  }, [current, isOpen]);

  // The dialog's own ways out (Escape on the sheet, a platform back gesture) go through the URL too.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return undefined;

    const handleCancel = (event: Event) => {
      event.preventDefault();
      closeRef.current();
    };
    const handleClose = () => {
      if (!closingRef.current) closeRef.current();
    };

    dialog.addEventListener("cancel", handleCancel);
    dialog.addEventListener("close", handleClose);
    return () => {
      dialog.removeEventListener("cancel", handleCancel);
      dialog.removeEventListener("close", handleClose);
    };
  }, []);

  return (
    <dialog
      aria-labelledby="detail-panel-title"
      className="detail-panel"
      onKeyDown={(event) => {
        // The side panel is not modal, so the browser gives it no Escape of its own.
        if (event.key === "Escape" && isSidePanel) {
          event.preventDefault();
          event.stopPropagation();
          close();
        }
      }}
      ref={dialogRef}
    >
      {view ? (
        <>
          <header className="detail-panel-head">
            <div className="detail-panel-heading">
              <p className="detail-panel-kind">{view.kindLabel}</p>
              <h2 id="detail-panel-title" ref={titleRef} tabIndex={-1}>{view.title}</h2>
            </div>
            <button aria-label="Close details" className="detail-panel-close" onClick={close} type="button">
              <FontAwesomeIcon name="xmark" size={18} />
            </button>
          </header>
          <div className="detail-panel-body">{view.body}</div>
          {view.previous || view.next ? (
            <nav aria-label="More details" className="detail-panel-steps">
              {view.previous ? (
                <DetailLink className="detail-panel-step is-previous" controls={controls} detail={view.previous.ref}>
                  <FontAwesomeIcon name="arrow-left" size={13} />
                  <span>{view.previous.label}</span>
                </DetailLink>
              ) : <span />}
              {view.next ? (
                <DetailLink className="detail-panel-step is-next" controls={controls} detail={view.next.ref}>
                  <span>{view.next.label}</span>
                  <FontAwesomeIcon name="arrow-right" size={13} />
                </DetailLink>
              ) : null}
            </nav>
          ) : null}
        </>
      ) : null}
    </dialog>
  );
}
