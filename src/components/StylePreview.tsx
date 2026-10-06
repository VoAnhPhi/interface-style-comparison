import type { DesignStyle } from "../data/designStyles";

/**
 * A decorative thumbnail of a style. The style name beside it is the real
 * label, so the thumbnail's own word is drawn by CSS from data-label and
 * never repeats as page text.
 */
export function StylePreview({ style }: { style: DesignStyle }) {
  return (
    <div className={`style-preview preview-${style.id}`} aria-hidden="true">
      <div className="preview-sidebar">
        <span />
        <span />
        <span />
      </div>
      <div className="preview-body">
        <div className="preview-head">
          <strong data-label={style.name.split(" ")[0]} />
          <span />
        </div>
        <div className="preview-chart">
          <span />
          <span />
          <span />
        </div>
        <div className="preview-grid">
          <span />
          <span />
          <span />
          <span />
        </div>
      </div>
    </div>
  );
}

