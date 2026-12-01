import { FontAwesomeIcon } from "../icons/FontAwesomeIcon";

type LinkAdjustmentNoticeProps = {
  title: string;
  items: readonly string[];
  onDismiss: () => void;
};

/**
 * Says what URL normalization removed or replaced (Compare and Finder). The
 * status region stays mounted while it is empty, so a new message is announced.
 * Its styles live in compare.css, which both pages load.
 */
export function LinkAdjustmentNotice({ title, items, onDismiss }: LinkAdjustmentNoticeProps) {
  const hasItems = items.length > 0;

  return (
    <div className={hasItems ? "cmp-adjustment has-message" : "cmp-adjustment"}>
      <div className="cmp-adjustment-body" role="status">
        {hasItems ? (
          <>
            <FontAwesomeIcon name="circle-info" size={16} />
            <div>
              <p className="cmp-adjustment-title">{title}</p>
              <ul>
                {items.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </div>
          </>
        ) : null}
      </div>
      {hasItems ? (
        <button
          aria-label="Dismiss link adjustment message"
          className="cmp-icon-button"
          onClick={onDismiss}
          type="button"
        >
          <FontAwesomeIcon name="xmark" size={16} />
        </button>
      ) : null}
    </div>
  );
}
