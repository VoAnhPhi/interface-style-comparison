import type { LevelPresentation, LevelShape } from "./landingData";

const STROKE = { fill: "none", stroke: "currentColor", strokeWidth: 1.6 } as const;
const STEP_HEIGHTS = [4, 7, 10, 13] as const;

function LevelGlyph({ shape, steps = 0 }: { shape: LevelShape; steps?: number }) {
  return (
    <svg aria-hidden="true" className="landing-level-glyph" focusable="false" viewBox="0 0 16 16">
      {shape === "ring" ? (
        <>
          <circle cx="8" cy="8" fill="currentColor" r="3.2" />
          <circle cx="8" cy="8" r="6.3" {...STROKE} />
        </>
      ) : null}
      {shape === "dot" ? <circle cx="8" cy="8" fill="currentColor" r="5.8" /> : null}
      {shape === "half" ? (
        <>
          <circle cx="8" cy="8" r="5.6" {...STROKE} />
          <path d="M8 2.4a5.6 5.6 0 0 0 0 11.2Z" fill="currentColor" />
        </>
      ) : null}
      {shape === "caution" ? (
        <>
          <path d="M8 2.1 14.3 13.4H1.7Z" strokeLinejoin="round" {...STROKE} />
          <path d="M8 6.4v3" stroke="currentColor" strokeLinecap="round" strokeWidth="1.6" />
          <circle cx="8" cy="11.4" fill="currentColor" r="0.9" />
        </>
      ) : null}
      {shape === "hollow" ? <circle cx="8" cy="8" r="5.6" {...STROKE} /> : null}
      {shape === "dash" ? (
        <path d="M3 8h10" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" />
      ) : null}
      {shape === "pending" ? <circle cx="8" cy="8" r="5.6" strokeDasharray="2.2 2.2" {...STROKE} /> : null}
      {shape === "steps"
        ? STEP_HEIGHTS.map((height, index) => (
            <rect
              fill="currentColor"
              height={height}
              key={height}
              opacity={index < steps ? 1 : 0.24}
              rx="0.6"
              width="2.6"
              x={1.4 + index * 3.6}
              y={14.5 - height}
            />
          ))
        : null}
    </svg>
  );
}

/** A qualitative level: text plus a shape, never a number. */
export function LevelBadge({ level }: { level: LevelPresentation }) {
  return (
    <span className={`landing-level is-${level.tone}`} data-shape={level.shape}>
      <LevelGlyph shape={level.shape} steps={level.steps} />
      <span>{level.label}</span>
    </span>
  );
}
