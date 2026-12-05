import type { MouseEvent } from "react";

/** A plain left click, the only kind a link handles in place; the others open a tab or a window. */
export function isPlainLeftClick(event: MouseEvent) {
  return event.button === 0 && !event.metaKey && !event.altKey && !event.ctrlKey && !event.shiftKey;
}
