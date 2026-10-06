import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigationType } from "react-router";

const STORAGE_KEY = "isr:open-disclosures";
/** History entries kept in session storage; older ones are dropped first. */
const MAX_ENTRIES = 60;

/** Open state per disclosure, per history entry. Only disclosures the reader toggled are recorded. */
type EntryState = Record<string, boolean>;

function readStoredEntries(): Map<string, EntryState> {
  try {
    const stored: unknown = JSON.parse(window.sessionStorage.getItem(STORAGE_KEY) ?? "{}");
    if (stored && typeof stored === "object") {
      return new Map(
        Object.entries(stored).filter(
          (entry): entry is [string, EntryState] => typeof entry[1] === "object" && entry[1] !== null,
        ),
      );
    }
  } catch {
    // Blocked or corrupt storage: start empty.
  }

  return new Map();
}

const entries = readStoredEntries();
let persistTimer = 0;

function persistEntries() {
  window.clearTimeout(persistTimer);
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(Object.fromEntries(entries)));
  } catch {
    // Blocked storage: open state still survives within this document.
  }
}

window.addEventListener("pagehide", persistEntries);

function readOpen(historyKey: string, memoryKey: string): boolean | undefined {
  const value = entries.get(historyKey)?.[memoryKey];

  return typeof value === "boolean" ? value : undefined;
}

function rememberOpen(historyKey: string, memoryKey: string, open: boolean) {
  const entry = entries.get(historyKey) ?? {};

  entries.delete(historyKey);
  entries.set(historyKey, { ...entry, [memoryKey]: open });

  while (entries.size > MAX_ENTRIES) {
    const [oldest] = entries.keys();
    entries.delete(oldest);
  }

  // Expand all toggles many disclosures in one go: write storage once.
  window.clearTimeout(persistTimer);
  persistTimer = window.setTimeout(persistEntries, 250);
}

/**
 * Open state of one disclosure that survives back, forward, and reload.
 * It is read during the first render, so a disclosure the reader had opened
 * renders open in the route's first commit and the app's scroll restoration
 * lands on the same content. Keyed by the history entry plus `memoryKey`;
 * without a `memoryKey` it is plain local state.
 */
export function useRememberedOpen(
  memoryKey: string | undefined,
  defaultOpen = false,
): readonly [open: boolean, setOpen: (open: boolean) => void] {
  const { key: historyKey } = useLocation();
  const navigationType = useNavigationType();
  const [open, setOpenState] = useState(
    () => (memoryKey ? readOpen(historyKey, memoryKey) : undefined) ?? defaultOpen,
  );
  const openRef = useRef(open);
  const historyKeyRef = useRef(historyKey);

  const setOpen = useCallback(
    (next: boolean) => {
      openRef.current = next;
      setOpenState(next);
      if (memoryKey) rememberOpen(historyKeyRef.current, memoryKey, next);
    },
    [memoryKey],
  );

  // The disclosure can stay mounted while the history entry changes. A new
  // entry (an in-page link, a pushed query change) has nothing stored yet:
  // carry the current state over, so reloading it keeps what the reader sees.
  // Back and forward return to an entry that may have been left in another
  // state: show that one, so the entry looks as it did, and as it would after
  // a reload, and scroll restoration lands on the same layout.
  useEffect(() => {
    if (historyKeyRef.current === historyKey) return;

    historyKeyRef.current = historyKey;
    if (!memoryKey) return;

    const stored = readOpen(historyKey, memoryKey);
    if (navigationType === "POP") {
      const next = stored ?? defaultOpen;
      if (next !== openRef.current) {
        openRef.current = next;
        setOpenState(next);
      }
    } else if (stored === undefined && openRef.current !== defaultOpen) {
      rememberOpen(historyKey, memoryKey, openRef.current);
    }
  }, [defaultOpen, historyKey, memoryKey, navigationType]);

  return [open, setOpen] as const;
}
