import { useId, type ReactNode, type Ref } from "react";
import {
  FINDER_CONSTRAINT_LABELS,
  FINDER_CONSTRAINTS,
  FINDER_PLATFORMS,
  FINDER_PRIORITIES,
  FINDER_PRIORITY_LABELS,
  MAX_FINDER_PRIORITIES,
  PRODUCT_CONTEXTS,
  PRODUCT_TYPES,
  USAGE_CONTEXT_LABELS,
  USAGE_CONTEXTS,
  withProductType,
  type FinderAnswers,
  type FinderPlatform,
  type FinderQueryState,
} from "../../domain/research";
import { FontAwesomeIcon } from "../icons/FontAwesomeIcon";
import { SelectionToggle } from "../research/SelectionToggle";

const PLATFORM_LABELS: Record<FinderPlatform, string> = {
  "mobile-web": "Mobile web",
  "native-mobile": "Native mobile app",
};

type FinderSetupProps = {
  state: FinderQueryState | null;
  onChange: (next: FinderQueryState | null) => void;
  onShowResults: () => void;
  productSelectRef: Ref<HTMLSelectElement>;
};

function toggleValue<Value>(values: readonly Value[], value: Value): Value[] {
  return values.includes(value) ? values.filter((entry) => entry !== value) : [...values, value];
}

type StepProps = {
  number: number;
  title: string;
  note?: ReactNode;
  children: ReactNode;
};

function Step({ number, title, note, children }: StepProps) {
  const titleId = useId();

  return (
    <div aria-labelledby={titleId} className="fnd-step" role="group">
      <div className="fnd-step-head">
        <h3 className="fnd-step-title" id={titleId}>
          <span className="fnd-step-number">{number}</span>
          {title}
        </h3>
        {note ? <p className="fnd-step-note">{note}</p> : null}
      </div>
      {children}
    </div>
  );
}

type ToggleListProps<Value extends string> = {
  values: readonly Value[];
  labels: Readonly<Record<Value, string>>;
  selected: readonly Value[];
  onToggle: (value: Value) => void;
  /** When set, options that are not selected cannot be added and point at this message. */
  limitReasonId?: string;
};

function ToggleList<Value extends string>({
  values,
  labels,
  selected,
  onToggle,
  limitReasonId,
}: ToggleListProps<Value>) {
  return (
    <ul className="fnd-toggles">
      {values.map((value) => {
        const pressed = selected.includes(value);

        return (
          <li key={value}>
            <SelectionToggle
              onToggle={() => onToggle(value)}
              pressed={pressed}
              unavailableReasonId={pressed ? undefined : limitReasonId}
            >
              {labels[value]}
            </SelectionToggle>
          </li>
        );
      })}
    </ul>
  );
}

export function FinderSetup({ state, onChange, onShowResults, productSelectRef }: FinderSetupProps) {
  const baseId = useId();
  const productId = `${baseId}-product`;
  const platformId = `${baseId}-platform`;
  const platformNoteId = `${baseId}-platform-note`;
  const priorityNoteId = `${baseId}-priority-note`;
  const purpose = PRODUCT_CONTEXTS.find(({ id }) => id === state?.answers.productType)?.purpose;
  const setAnswers = (changes: Partial<FinderAnswers>) => {
    if (state) onChange({ ...state, answers: { ...state.answers, ...changes } });
  };

  return (
    <section aria-labelledby={`${baseId}-title`} className="fnd-setup">
      <div className="fnd-setup-head">
        <h2 className="fnd-setup-title" id={`${baseId}-title`}>Your product</h2>
        {state ? (
          <button className="fnd-reset" onClick={() => onChange(null)} type="button">
            <FontAwesomeIcon name="arrows-rotate" size={13} />
            Start over
          </button>
        ) : null}
      </div>

      <Step number={1} title="What are you building?">
        <label className="cmp-visually-hidden" htmlFor={productId}>Product type</label>
        <div className="cmp-select">
          <select
            id={productId}
            onChange={(event) => {
              const productType = PRODUCT_TYPES.find((value) => value === event.target.value);
              if (productType) onChange(withProductType(state, productType));
            }}
            ref={productSelectRef}
            value={state?.answers.productType ?? ""}
          >
            <option disabled value="">Choose a product type</option>
            {PRODUCT_CONTEXTS.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
          </select>
          <FontAwesomeIcon className="cmp-select-icon" name="chevron-down" size={14} />
        </div>
        {purpose ? <p className="fnd-step-note">{purpose}</p> : null}
        {state ? (
          <button className="cmp-text-link fnd-jump" onClick={onShowResults} type="button">
            See the directions
            <FontAwesomeIcon name="arrow-right" size={14} />
          </button>
        ) : null}
      </Step>

      {state ? (
        <>
          <Step
            note="Optional. Starts with what is typical for this product."
            number={2}
            title="How will people use it?"
          >
            <ToggleList
              labels={USAGE_CONTEXT_LABELS}
              onToggle={(value) => setAnswers({ usageContexts: toggleValue(state.answers.usageContexts, value) })}
              selected={state.answers.usageContexts}
              values={USAGE_CONTEXTS}
            />
            <div className="fnd-platform">
              <label htmlFor={platformId}>Mobile platform</label>
              <div className="cmp-select">
                <select
                  aria-describedby={platformNoteId}
                  id={platformId}
                  onChange={(event) => onChange({
                    ...state,
                    platform: FINDER_PLATFORMS.find((value) => value === event.target.value) ?? null,
                  })}
                  value={state.platform ?? ""}
                >
                  <option value="">Not specified</option>
                  {FINDER_PLATFORMS.map((value) => (
                    <option key={value} value={value}>{PLATFORM_LABELS[value]}</option>
                  ))}
                </select>
                <FontAwesomeIcon className="cmp-select-icon" name="chevron-down" size={14} />
              </div>
              <p className="fnd-step-note" id={platformNoteId}>
                Adds each direction's responsive level. It does not change the match.
              </p>
            </div>
          </Step>

          <Step
            note={(
              <span id={priorityNoteId} role="status">
                {state.answers.priorities.length} of {MAX_FINDER_PRIORITIES} chosen.
                {state.answers.priorities.length >= MAX_FINDER_PRIORITIES ? " Remove one to choose another." : ""}
              </span>
            )}
            number={3}
            title="What matters most?"
          >
            <ToggleList
              labels={FINDER_PRIORITY_LABELS}
              limitReasonId={state.answers.priorities.length >= MAX_FINDER_PRIORITIES ? priorityNoteId : undefined}
              onToggle={(value) => setAnswers({ priorities: toggleValue(state.answers.priorities, value) })}
              selected={state.answers.priorities}
              values={FINDER_PRIORITIES}
            />
          </Step>

          <Step note="Optional. Each one can raise a risk." number={4} title="What limits the project?">
            <ToggleList
              labels={FINDER_CONSTRAINT_LABELS}
              onToggle={(value) => setAnswers({ constraints: toggleValue(state.answers.constraints, value) })}
              selected={state.answers.constraints}
              values={FINDER_CONSTRAINTS}
            />
          </Step>
        </>
      ) : null}
    </section>
  );
}
