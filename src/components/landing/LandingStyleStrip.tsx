import { useRef } from "react";
import { FontAwesomeIcon } from "../icons/FontAwesomeIcon";
import { StyleCard } from "../research/StyleCard";
import type { GalleryStyle } from "../research/galleryStyles";
import { useStripScroll } from "./useStripScroll";

type LandingStyleStripProps = {
  styles: readonly GalleryStyle[];
};

/**
 * Every catalog style as one horizontal, snapping row of large images.
 * The section keeps the shareable `#directions` anchor.
 */
export function LandingStyleStrip({ styles }: LandingStyleStripProps) {
  const listRef = useRef<HTMLUListElement>(null);
  const previousRef = useRef<HTMLButtonElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const { atStart, atEnd, scrollByPage } = useStripScroll(listRef);

  // A disabled button cannot hold focus. A press that reaches an end hands
  // focus to the other button before this one disables, so focus never drops
  // to the page body.
  const page = (direction: -1 | 1) => {
    if (scrollByPage(direction)) {
      (direction > 0 ? previousRef : nextRef).current?.focus({ preventScroll: true });
    }
  };

  return (
    <section aria-labelledby="landing-strip-title" className="landing-strip" id="directions">
      <div className="landing-strip-head">
        <h2 id="landing-strip-title">Browse {styles.length} styles</h2>
        <div className="landing-strip-controls">
          <button
            aria-controls="landing-strip-list"
            aria-label="Previous styles"
            className="landing-strip-button"
            disabled={atStart}
            onClick={() => page(-1)}
            ref={previousRef}
            type="button"
          >
            <FontAwesomeIcon name="arrow-left" />
          </button>
          <button
            aria-controls="landing-strip-list"
            aria-label="Next styles"
            className="landing-strip-button"
            disabled={atEnd}
            onClick={() => page(1)}
            ref={nextRef}
            type="button"
          >
            <FontAwesomeIcon name="arrow-right" />
          </button>
        </div>
      </div>

      <ul className="landing-strip-list" id="landing-strip-list" ref={listRef} role="list">
        {styles.map((style) => (
          <li key={style.id}>
            <StyleCard
              href={style.href}
              image={style.image}
              label={style.label}
              name={style.name}
              objectPosition={style.objectPosition}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
