import { type ReactNode } from "react";
import type { MethodologyLink, MethodologyRule, MethodologyTerm } from "../../domain/research";
import { FontAwesomeIcon } from "../icons/FontAwesomeIcon";
import { MethodologyTargetContext, useAnchorTarget } from "./methodologyTarget";


/** Shares the URL fragment target so the matching definition can highlight itself. */
export function MethodologyTargetProvider({
  targetId,
  children,
}: {
  targetId: string | null;
  children: ReactNode;
}) {
  return <MethodologyTargetContext value={targetId}>{children}</MethodologyTargetContext>;
}

const UNBREAKABLE_TOKEN = /(\d{4}-\d{2}-\d{2}|YYYY-MM-DD)/;

/** Renders copy with dates kept on one line, so 2026-10-04 never breaks at a hyphen. */
export function InlineText({ text }: { text: string }) {
  const parts = text.split(UNBREAKABLE_TOKEN);

  return (
    <>
      {parts.map((part, index) =>
        index % 2 === 1 ? (
          <span className="methodology-nowrap" key={`${index}-${part}`}>
            {part}
          </span>
        ) : (
          part
        ),
      )}
    </>
  );
}

export function LinkedTag() {
  return (
    <span className="methodology-tag methodology-linked-tag" data-tone="accent">
      <FontAwesomeIcon name="link" size={11} />
      Linked here
    </span>
  );
}

type TagTone = "solid" | "dashed" | "accent";

export function MethodologyTag({ children, tone = "solid" }: { children: ReactNode; tone?: TagTone }) {
  return (
    <span className="methodology-tag" data-tone={tone}>
      {children}
    </span>
  );
}

export function SeeAlso({ links }: { links?: readonly MethodologyLink[] }) {
  if (!links || links.length === 0) {
    return null;
  }

  return (
    <p className="methodology-see-also">
      <span>See also</span>{" "}
      {links.map((link) => (
        <a className="methodology-inline-link" href={`#${link.anchorId}`} key={link.anchorId}>
          {link.label}
        </a>
      ))}
    </p>
  );
}

type TermItemProps = {
  term: MethodologyTerm;
  /** Tags rendered next to the term, such as Core, Deferred, or Priority 1. */
  tags?: ReactNode;
  /** Rendered before the meaning, such as a criterion's guiding question. */
  lead?: ReactNode;
  children?: ReactNode;
};

/** One `<dt>`/`<dd>` pair with its stable anchor; render inside `TermList`. */
export function TermItem({ term, tags, lead, children }: TermItemProps) {
  const { isTargeted, anchorProps } = useAnchorTarget(term.anchorId);

  return (
    <div className="methodology-term" {...anchorProps}>
      <dt>
        <span className="methodology-term-label">{term.label}</span>{" "}
        <code className="methodology-code">{term.value}</code>
        {tags ? <> {tags}</> : null}
        {isTargeted ? <> <LinkedTag /></> : null}
      </dt>
      <dd>
        {lead ? <p className="methodology-term-lead">{lead}</p> : null}
        <p>
          <InlineText text={term.meaning} />
        </p>
        {children}
        {term.note ? (
          <p className="methodology-term-note">
            <InlineText text={term.note} />
          </p>
        ) : null}
        <SeeAlso links={term.seeAlso} />
      </dd>
    </div>
  );
}

export function TermList({ children }: { children: ReactNode }) {
  return <dl className="methodology-terms">{children}</dl>;
}

export function TermValues({
  label,
  values,
}: {
  label: string;
  values: readonly { value: string; label: string }[];
}) {
  if (values.length === 0) {
    return null;
  }

  return (
    <div className="methodology-term-values">
      <span className="methodology-mini-label">{label}</span>
      <ul className="methodology-chips">
        {values.map(({ value, label: valueLabel }) => (
          <li key={value}>{valueLabel}</li>
        ))}
      </ul>
    </div>
  );
}

function RuleItem({ rule }: { rule: MethodologyRule }) {
  const { isTargeted, anchorProps } = useAnchorTarget(rule.anchorId);

  return (
    <li className="methodology-rule" {...anchorProps}>
      <h3>
        <span>{rule.title}</span>
        {isTargeted ? <> <LinkedTag /></> : null}
      </h3>
      <p>
        <InlineText text={rule.detail} />
      </p>
      <SeeAlso links={rule.seeAlso} />
    </li>
  );
}

/** Numbered rules or limitations, each with its own anchor. */
export function RuleList({ rules }: { rules: readonly MethodologyRule[] }) {
  return (
    <ol className="methodology-rules" role="list">
      {rules.map((rule) => (
        <RuleItem key={rule.id} rule={rule} />
      ))}
    </ol>
  );
}

export function BulletList({ items }: { items: readonly string[] }) {
  return (
    <ul className="methodology-bullets">
      {items.map((item) => (
        <li key={item}>
          <InlineText text={item} />
        </li>
      ))}
    </ul>
  );
}
