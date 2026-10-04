import type { ReactNode, Ref } from "react";

type CompareSectionHeadingProps = {
  id: string;
  kicker: string;
  title: string;
  description?: ReactNode;
  headingRef?: Ref<HTMLHeadingElement>;
};

export function CompareSectionHeading({
  id,
  kicker,
  title,
  description,
  headingRef,
}: CompareSectionHeadingProps) {
  return (
    <header className="cmp-section-heading">
      <div>
        <span className="cmp-kicker">{kicker}</span>
        <h2 id={id} ref={headingRef} tabIndex={headingRef ? -1 : undefined}>{title}</h2>
      </div>
      {description ? <p>{description}</p> : null}
    </header>
  );
}
