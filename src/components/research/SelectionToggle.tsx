import type { ReactNode, Ref } from "react";
import { FontAwesomeIcon } from "../icons/FontAwesomeIcon";

type SelectionToggleProps = {
  children: ReactNode;
  pressed: boolean;
  onToggle: () => void;
  /** Id of the message that explains why this option cannot be added right now. */
  unavailableReasonId?: string;
  ref?: Ref<HTMLButtonElement>;
};

/**
 * One option in a multiple-choice set (Compare directions, Finder answers). An
 * unavailable option stays focusable and points at the reason. Its styles live
 * in compare.css, which both pages load.
 */
export function SelectionToggle({ children, pressed, onToggle, unavailableReasonId, ref }: SelectionToggleProps) {
  return (
    <button
      aria-describedby={unavailableReasonId}
      aria-disabled={unavailableReasonId ? true : undefined}
      aria-pressed={pressed}
      className="cmp-toggle"
      onClick={() => {
        if (!unavailableReasonId) onToggle();
      }}
      ref={ref}
      type="button"
    >
      <span aria-hidden="true" className="cmp-toggle-box">
        {pressed ? <FontAwesomeIcon name="check" size={12} /> : null}
      </span>
      <span className="cmp-toggle-name">{children}</span>
    </button>
  );
}
