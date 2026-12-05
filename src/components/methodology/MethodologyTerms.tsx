import { type ReactNode } from "react";
import type { MethodologyLink, MethodologyRule, MethodologyTerm } from "../../domain/research";
import { FontAwesomeIcon } from "../icons/FontAwesomeIcon";
import { Disclosure } from "../research/Disclosure";
import { getMemoryKey, IN_PAGE_TARGET_PROPS } from "./methodologyNavigation";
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
  /** Tags rendered next to the term, such as Deferred or Priority 1. */
  tags?: ReactNode;
  /** A short line kept visible under the label, such as a criterion's guiding question. */
  hint?: ReactNode;
  children?: ReactNode;
};

/**
 * One definition with its stable anchor; render inside `TermList`. The label
 * stays visible; the meaning and the stored value sit one press away. The id lives on the
 * always-visible row, so a deep link lands on it and opens it.
 */
export function TermItem({ term, tags, hint, children }: TermItemProps) {
  const { isTargeted, anchorProps } = useAnchorTarget(term.anchorId);

  return (
    <li className="methodology-term" {...IN_PAGE_TARGET_PROPS} {...anchorProps}>
      <Disclosure
        className="methodology-term-disclosure"
        memoryKey={getMemoryKey(term.anchorId)}
        openOnTarget
        summary={
          <>
            <span className="methodology-term-label">{term.label}</span>
            {tags}
            {isTargeted ? <LinkedTag /> : null}
            {hint ? <span className="methodology-summary-hint">{hint}</span> : null}
          </>
        }
      >
        {/* The value the records store, kept with the definition so the row stays one line. */}
        <p className="methodology-term-value">
          Recorded as <code className="methodology-code">{term.value}</code>
        </p>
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
      </Disclosure>
    </li>
  );
}

export function TermList({ children }: { children: ReactNode }) {
  return (
    <ul className="methodology-terms" role="list">
      {children}
    </ul>
  );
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
    <li className="methodology-rule" {...IN_PAGE_TARGET_PROPS} {...anchorProps}>
      <Disclosure
        className="methodology-rule-disclosure"
        memoryKey={getMemoryKey(rule.anchorId)}
        openOnTarget
        summary={
          <>
            <span className="methodology-rule-title">{rule.title}</span>
            {isTargeted ? <LinkedTag /> : null}
          </>
        }
      >
        <p>
          <InlineText text={rule.detail} />
        </p>
        <SeeAlso links={rule.seeAlso} />
      </Disclosure>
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
