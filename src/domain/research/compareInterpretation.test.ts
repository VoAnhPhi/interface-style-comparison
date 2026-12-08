import { describe, expect, it } from "vitest";

import { normalizedResearchStyles } from "./catalog";
import {
  CONTEXT_FOCUS,
  buildComparison,
  type CompareGuidanceKind,
  type CompareResult,
} from "./compareInterpretation";
import { PRODUCT_CONTEXTS } from "./context";
import type { EvaluationDetail, ProductFit } from "./evaluation";
import type { ResearchStyle } from "./style";
import {
  COMPARISON_CONTEXTS,
  CORE_EVALUATION_CRITERIA,
  PRODUCT_TYPES,
  VISUAL_DNA_DIMENSIONS,
  type ComparisonContext,
  type ComplexityLevel,
  type CoreEvaluationCriterion,
  type EvaluationLevel,
  type ProductType,
} from "./vocabulary";

type QualitativeCriterion = Exclude<CoreEvaluationCriterion, "implementation-complexity">;

type FixtureLevels = Record<QualitativeCriterion, EvaluationLevel> & {
  "implementation-complexity": ComplexityLevel;
};

type FixtureOptions = {
  levels?: Partial<FixtureLevels>;
  /** Product types whose fit is recorded as not evaluated. */
  unratedFits?: readonly ProductType[];
  /** Product types with no product-fit record at all. */
  absentFits?: readonly ProductType[];
};

type SweepEntry = {
  context: ComparisonContext;
  styles: readonly ResearchStyle[];
  result: CompareResult;
};

const TOO_FEW_CRITERIA =
  "Too few criteria are evaluated for these directions to state trade-offs yet.";

const STATEMENT_OPENINGS: Record<CompareGuidanceKind, (name: string) => string> = {
  choose: (name) => `Choose ${name} when `,
  "use-selectively": (name) => `Use ${name} selectively when `,
  "avoid-full-system": (name) => `Avoid ${name} as the full system when `,
};

const FORBIDDEN_WORDING =
  /\b(?:winners?|best|overall|scor(?:e|es|ed|ing)|percent(?:ages?)?|rank(?:s|ed|ing)?|ratings?)\b|%/i;

const EM_DASH = String.fromCharCode(0x2014);

const DISTINCTIVE_LOOK_AVOID = "the brand depends on a distinctive look";
const VISUAL_EXPRESSION_SELECTIVE = "need more visual expression";
const VISUAL_IDENTITY_CHOOSE = "visual identity must stand out";

/** Clauses that would cite usability or accessibility as a reason to choose or avoid. */
const USABILITY_AND_ACCESSIBILITY_CLAUSES = [
  "users need an effortless task flow",
  "accessibility headroom is a priority",
  "users depend on fast, repeated task completion",
  "accessibility is critical",
];

const REFERENCE_LEVELS: FixtureLevels = {
  usability: "strong",
  accessibility: "strong",
  "implementation-complexity": "low",
  scalability: "strong",
  "information-density": "moderate",
  "visual-expression": "moderate",
};

function catalogStyle(id: string): ResearchStyle {
  const style = normalizedResearchStyles.find((candidate) => candidate.id === id);

  if (!style) {
    throw new Error(`Missing catalog style: ${id}`);
  }

  return style;
}

function productContextName(productType: ProductType): string {
  const productContext = PRODUCT_CONTEXTS.find(({ id }) => id === productType);

  if (!productContext) {
    throw new Error(`Missing product context: ${productType}`);
  }

  return productContext.name;
}

function fixtureDetail(level: string): EvaluationDetail {
  const reason =
    level === "not-evaluated" ? "No research supports a level here yet."
      : level === "not-applicable" ? "The criterion does not apply to this direction."
        : `The fixture records ${level} here.`;

  return {
    reason,
    strengths: [],
    risks: [],
    conditions: [],
    evidence: [],
    claimType: "project-inference",
  };
}

/**
 * A copy of a catalog record with explicit levels and fits, so these tests do
 * not move when the research data is revised.
 */
function fixtureStyle(id: string, name: string, options: FixtureOptions = {}): ResearchStyle {
  const levels: FixtureLevels = { ...REFERENCE_LEVELS, ...options.levels };
  const unratedFits = options.unratedFits ?? [];
  const absentFits = options.absentFits ?? [];

  return {
    ...catalogStyle("minimal-clean"),
    id,
    slug: id,
    name,
    productionReadiness: "production-ready",
    evaluations: {
      usability: {
        criterion: "usability",
        level: levels.usability,
        ...fixtureDetail(levels.usability),
      },
      accessibility: {
        criterion: "accessibility",
        level: levels.accessibility,
        ...fixtureDetail(levels.accessibility),
      },
      "implementation-complexity": {
        criterion: "implementation-complexity",
        level: levels["implementation-complexity"],
        ...fixtureDetail(levels["implementation-complexity"]),
      },
      scalability: {
        criterion: "scalability",
        level: levels.scalability,
        ...fixtureDetail(levels.scalability),
      },
      "information-density": {
        criterion: "information-density",
        level: levels["information-density"],
        ...fixtureDetail(levels["information-density"]),
      },
      "visual-expression": {
        criterion: "visual-expression",
        level: levels["visual-expression"],
        ...fixtureDetail(levels["visual-expression"]),
      },
    },
    productFit: PRODUCT_TYPES
      .filter((productType) => !absentFits.includes(productType))
      .map((productType): ProductFit => {
        const level = unratedFits.includes(productType) ? "not-evaluated" : "medium";

        return { productType, level, ...fixtureDetail(level) };
      }),
  };
}

function rowFor(result: CompareResult, criterion: CoreEvaluationCriterion) {
  const row = result.criteria.find((candidate) => candidate.criterion === criterion);

  if (!row) {
    throw new Error(`Missing criteria row: ${criterion}`);
  }

  return row;
}

function noTradeOffMessage(result: CompareResult): string | undefined {
  return result.notices.find(({ kind }) => kind === "no-trade-offs")?.message;
}

function guidanceText(result: CompareResult, styleId: string): string {
  return result.guidance
    .filter((guidance) => guidance.styleId === styleId)
    .flatMap(({ statements }) => statements.map(({ text }) => text))
    .join(" ");
}

/** Every ordered pair and every unordered triple of the given records. */
function getSelections(styles: readonly ResearchStyle[]): ResearchStyle[][] {
  const selections: ResearchStyle[][] = [];

  styles.forEach((first) => {
    styles.forEach((second) => {
      if (first !== second) selections.push([first, second]);
    });
  });

  styles.forEach((first, firstIndex) => {
    styles.slice(firstIndex + 1).forEach((second, offset) => {
      styles.slice(firstIndex + offset + 2).forEach((third) => {
        selections.push([first, second, third]);
      });
    });
  });

  return selections;
}

const SELECTIONS = getSelections(normalizedResearchStyles);

const SWEEP: readonly SweepEntry[] = COMPARISON_CONTEXTS.flatMap((context) =>
  SELECTIONS.map((styles) => ({ context, styles, result: buildComparison(styles, context) })),
);

function describeEntry({ context, styles }: SweepEntry): string {
  return `${context} [${styles.map(({ id }) => id).join(", ")}]`;
}

/** The wording the interpretation layer writes itself: statements, trade-offs, and notices. */
function generatedTexts(result: CompareResult): string[] {
  return [
    ...result.guidance.flatMap(({ statements }) => statements.map(({ text }) => text)),
    ...result.tradeOffs.map(({ text }) => text),
    ...result.notices.map(({ message }) => message),
  ];
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Record names and characteristics are research data, so a name such as "Web 2.0" is not a rating. */
function withoutRecordText(text: string, styles: readonly ResearchStyle[]): string {
  const values = styles
    .flatMap(({ name, characteristics }) => [name, ...characteristics])
    .sort((first, second) => second.length - first.length);

  return text.replace(new RegExp(values.map(escapeRegExp).join("|"), "gi"), "");
}

function collectKeys(value: unknown, keys: Set<string>): Set<string> {
  if (Array.isArray(value)) {
    value.forEach((item) => collectKeys(item, keys));
  } else if (value !== null && typeof value === "object") {
    Object.entries(value).forEach(([key, item]) => {
      keys.add(key);
      collectKeys(item, keys);
    });
  }

  return keys;
}

const reference = fixtureStyle("reference-direction", "Reference Direction");
const twin = fixtureStyle("reference-twin", "Reference Twin");
const partial = fixtureStyle("partial-direction", "Partial Direction", {
  levels: { usability: "not-evaluated", accessibility: "not-applicable" },
  unratedFits: ["dashboard-admin"],
  absentFits: ["documentation"],
});

describe("Compare context focus", () => {
  it("covers exactly the ten product types", () => {
    expect(Object.keys(CONTEXT_FOCUS).sort()).toEqual([...PRODUCT_TYPES].sort());
  });

  it.each(PRODUCT_TYPES)(
    "gives %s core criteria, Visual DNA, a rationale, and the project-inference claim type",
    (productType) => {
      const focus = CONTEXT_FOCUS[productType];

      expect(focus.criteria.length).toBeGreaterThan(0);
      expect(new Set(focus.criteria).size).toBe(focus.criteria.length);
      focus.criteria.forEach((criterion) => {
        expect(CORE_EVALUATION_CRITERIA).toContain(criterion);
      });

      expect(focus.visualDNA.length).toBeGreaterThan(0);
      expect(new Set(focus.visualDNA).size).toBe(focus.visualDNA.length);
      focus.visualDNA.forEach((dimension) => {
        expect(VISUAL_DNA_DIMENSIONS).toContain(dimension);
      });

      expect(focus.rationale.trim()).not.toBe("");
      expect(focus.rationale).not.toMatch(/\d|%/);
      expect(focus.rationale).not.toContain(EM_DASH);
      expect(focus.claimType).toBe("project-inference");
    },
  );

  it("marks the focus of the selected context in the criteria and Visual DNA rows", () => {
    const selection = [reference, twin];

    PRODUCT_TYPES.forEach((productType) => {
      const result = buildComparison(selection, productType);
      const focus = CONTEXT_FOCUS[productType];

      expect(result.focus).toEqual(focus);
      expect(
        result.criteria.filter(({ isFocus }) => isFocus).map(({ criterion }) => criterion).sort(),
      ).toEqual([...focus.criteria].sort());
      expect(
        result.visualDNA.filter(({ isFocus }) => isFocus).map(({ dimension }) => dimension).sort(),
      ).toEqual([...focus.visualDNA].sort());
    });

    const general = buildComparison(selection, "general");

    expect(general.focus).toBeNull();
    expect(general.criteria.some(({ isFocus }) => isFocus)).toBe(false);
    expect(general.visualDNA.some(({ isFocus }) => isFocus)).toBe(false);
  });

  it("states trade-offs only on the focus criteria of a product context", () => {
    const violations: string[] = [];

    SWEEP.forEach((entry) => {
      const { context, result } = entry;

      if (context === "general") return;

      result.tradeOffs.forEach(({ criteria }) => {
        const outside = criteria.filter(
          (criterion) => !CONTEXT_FOCUS[context].criteria.includes(criterion),
        );

        if (outside.length > 0) {
          violations.push(`${describeEntry(entry)}: ${outside.join(", ")}`);
        }
      });
    });

    expect(violations).toEqual([]);
  });
});

describe("Compare interpretation wording across the catalog", () => {
  it("covers every ordered pair and every triple of the catalog in all eleven contexts", () => {
    const count = normalizedResearchStyles.length;

    // The 13 base records plus the ADR 0012 entries added so far (IBM Carbon, Apple HIG).
    expect(count).toBe(15);
    expect(COMPARISON_CONTEXTS).toHaveLength(11);
    expect(SWEEP).toHaveLength(
      11 * (count * (count - 1) + (count * (count - 1) * (count - 2)) / 6),
    );
  });

  it("never names a winner, a best style, an overall score, a rank, or a percentage", () => {
    const violations = SWEEP.flatMap((entry) =>
      generatedTexts(entry.result)
        .filter((text) => {
          const ownWording = withoutRecordText(text, entry.styles);

          return FORBIDDEN_WORDING.test(ownWording) || ownWording.includes(EM_DASH);
        })
        .map((text) => `${describeEntry(entry)}: ${text}`),
    );

    expect(violations).toEqual([]);
  });

  it("writes no digits, so no score, decimal rating, or percentage, in its own wording", () => {
    const violations = SWEEP.flatMap((entry) =>
      generatedTexts(entry.result)
        .filter((text) => /\d/.test(withoutRecordText(text, entry.styles)))
        .map((text) => `${describeEntry(entry)}: ${text}`),
    );

    expect(violations).toEqual([]);
  });

  it("returns no winner, rank, score, or percentage field", () => {
    const keys = new Set<string>();

    SWEEP.forEach(({ result }) => collectKeys(result, keys));

    expect([...keys].filter((key) => /winner|best|overall|score|rank|percent/i.test(key)))
      .toEqual([]);
  });

  it("phrases every guidance statement as a condition for its own direction", () => {
    const violations: string[] = [];

    SWEEP.forEach((entry) => {
      const { styles, result } = entry;

      if (result.guidance.length !== styles.length) {
        violations.push(`${describeEntry(entry)}: ${result.guidance.length} guidance cards`);
      }

      result.guidance.forEach((guidance, index) => {
        const style = styles[index];

        if (!style || guidance.styleId !== style.id || guidance.statements.length === 0) {
          violations.push(`${describeEntry(entry)}: guidance card ${index} has no statement for its direction`);
          return;
        }

        guidance.statements.forEach(({ kind, text }) => {
          const opening = STATEMENT_OPENINGS[kind](style.name);
          const condition = text.slice(opening.length, -1);

          if (
            !text.startsWith(opening)
            || !text.endsWith(".")
            || !/^[a-z]/.test(condition)
            || condition.endsWith(".")
          ) {
            violations.push(`${describeEntry(entry)}: ${kind}: ${text}`);
          }
        });
      });
    });

    expect(violations).toEqual([]);
  });

  it("never argues for visual expression on a card that avoids a direction for a distinctive look", () => {
    const violations: string[] = [];
    let avoidCards = 0;
    let selectiveCards = 0;

    SWEEP.forEach((entry) => {
      entry.result.guidance.forEach(({ styleName, statements }) => {
        const avoidsForLook = statements.some(
          ({ kind, text }) => kind === "avoid-full-system" && text.includes(DISTINCTIVE_LOOK_AVOID),
        );
        const usesForExpression = statements.some(
          ({ kind, text }) => kind === "use-selectively" && text.includes(VISUAL_EXPRESSION_SELECTIVE),
        );
        const choosesForIdentity = statements.some(
          ({ kind, text }) => kind === "choose" && text.includes(VISUAL_IDENTITY_CHOOSE),
        );

        if (avoidsForLook) avoidCards += 1;
        if (usesForExpression) selectiveCards += 1;

        if (avoidsForLook && (usesForExpression || choosesForIdentity)) {
          violations.push(`${describeEntry(entry)}: ${styleName}`);
        }
      });
    });

    // Both clauses must still occur, or this check would pass without testing anything.
    expect(avoidCards).toBeGreaterThan(0);
    expect(selectiveCards).toBeGreaterThan(0);
    expect(violations).toEqual([]);
  });

  it("names both directions of every trade-off and states each pair once", () => {
    const violations: string[] = [];

    SWEEP.forEach((entry) => {
      const pairs = new Set<string>();

      entry.result.tradeOffs.forEach(({ styleIds, criteria, text }) => {
        const names = styleIds.map(
          (styleId) => entry.styles.find(({ id }) => id === styleId)?.name,
        );
        const pair = [...styleIds].sort().join("+");

        if (
          styleIds[0] === styleIds[1]
          || names.some((name) => !name || !text.includes(name))
          || criteria.length === 0
          || pairs.has(pair)
        ) {
          violations.push(`${describeEntry(entry)}: ${text}`);
        }

        pairs.add(pair);
      });
    });

    expect(violations).toEqual([]);
  });
});

describe("Compare general and product contexts", () => {
  it("shows no product fit in the general context", () => {
    const result = buildComparison([reference, partial], "general");

    expect(result.contextName).toBe("General");
    expect(result.focus).toBeNull();
    expect(result.productFit).toBeNull();
    expect(result.styles.map(({ contextFit }) => contextFit)).toEqual([null, null]);
    expect(result.guidance.map(({ basis, reason }) => ({ basis, reason }))).toEqual([
      { basis: "characteristics", reason: null },
      { basis: "characteristics", reason: null },
    ]);
    expect(
      result.missingData.flatMap(({ items }) => items).filter(({ kind }) => kind === "product-fit"),
    ).toEqual([]);
    expect(result.notices.map(({ kind }) => kind)).toContain("general-context");
  });

  it("keeps product fit out of the general no-trade-off notice", () => {
    const result = buildComparison([reference, twin], "general");
    const message = noTradeOffMessage(result);

    expect(result.tradeOffs).toEqual([]);
    expect(message).toMatch(/production readiness/);
    expect(message).not.toMatch(/product[- ]fit/i);
  });

  it.each(PRODUCT_TYPES)("names the %s context in its product fit and no-trade-off notice", (productType) => {
    const name = productContextName(productType);
    const result = buildComparison([reference, twin], productType);

    expect(result.contextName).toBe(name);
    expect(result.productFit).toMatchObject({ productType, contextName: name });
    expect(result.tradeOffs).toEqual([]);
    expect(noTradeOffMessage(result)).toContain(name);
    expect(result.notices.map(({ kind }) => kind)).not.toContain("general-context");
  });

  it("applies the context rules to every pair and triple of the catalog", () => {
    const violations: string[] = [];

    SWEEP.forEach((entry) => {
      const { context, result } = entry;
      const message = noTradeOffMessage(result);
      const hasGeneralNotice = result.notices.some(({ kind }) => kind === "general-context");

      if (context === "general") {
        if (result.productFit !== null || result.styles.some(({ contextFit }) => contextFit !== null)) {
          violations.push(`${describeEntry(entry)}: product fit in the general context`);
        }

        if (!hasGeneralNotice) {
          violations.push(`${describeEntry(entry)}: no general-context notice`);
        }

        if (message && /product[- ]fit/i.test(message)) {
          violations.push(`${describeEntry(entry)}: ${message}`);
        }

        return;
      }

      const name = productContextName(context);

      if (
        result.contextName !== name
        || result.productFit?.productType !== context
        || result.productFit.contextName !== name
      ) {
        violations.push(`${describeEntry(entry)}: product fit does not name ${name}`);
      }

      if (hasGeneralNotice) {
        violations.push(`${describeEntry(entry)}: general-context notice in a product context`);
      }

      if (message && message !== TOO_FEW_CRITERIA && !message.includes(name)) {
        violations.push(`${describeEntry(entry)}: ${message}`);
      }
    });

    expect(violations).toEqual([]);
  });
});

describe("Compare missing and inapplicable research", () => {
  it("keeps not-evaluated and not-applicable levels in their cells instead of a neutral level", () => {
    const result = buildComparison([reference, partial], "general");
    const usability = rowFor(result, "usability");
    const accessibility = rowFor(result, "accessibility");

    expect(usability.cells[1]).toMatchObject({
      styleId: partial.id,
      level: "not-evaluated",
      isMissing: true,
    });
    expect(accessibility.cells[1]).toMatchObject({
      styleId: partial.id,
      level: "not-applicable",
    });

    [usability, accessibility].forEach((row) => {
      expect(row.comparable).toBe(false);
      expect(row.differs).toBe(false);
    });
  });

  it.each(["general", "dashboard-admin", "saas-product"] as const)(
    "keeps unrated cells out of the %s trade-offs",
    (context) => {
      expect(buildComparison([reference, partial], context).tradeOffs).toEqual([]);
    },
  );

  it("still states the trade-off on an evaluated criterion next to unrated ones", () => {
    const narrower = fixtureStyle("narrower-direction", "Narrower Direction", {
      levels: {
        usability: "not-evaluated",
        accessibility: "not-applicable",
        scalability: "moderate",
      },
    });

    expect(buildComparison([reference, narrower], "general").tradeOffs).toEqual([
      {
        styleIds: [reference.id, narrower.id],
        criteria: ["scalability"],
        text: "Reference Direction gives more room to scale than Narrower Direction.",
        claimType: "project-inference",
      },
    ]);
  });

  it("lists not-evaluated research in missing data and leaves complete directions out", () => {
    const general = buildComparison([reference, partial], "general");
    const dashboard = buildComparison([reference, partial], "dashboard-admin");

    expect(general.missingData.map(({ styleId }) => styleId)).toEqual([partial.id]);
    expect(general.missingData[0]?.items).toContainEqual({
      kind: "criterion",
      criterion: "usability",
    });

    expect(dashboard.missingData.map(({ styleId }) => styleId)).toEqual([partial.id]);
    expect(dashboard.missingData[0]?.items).toContainEqual({
      kind: "criterion",
      criterion: "usability",
    });
    expect(dashboard.missingData[0]?.items).toContainEqual({
      kind: "product-fit",
      productType: "dashboard-admin",
    });
  });

  it.each(["not-evaluated", "not-applicable"] as const)(
    "never reads a %s level as moderate",
    (level) => {
      const unrated = fixtureStyle("unrated-expression", "Unrated Expression", {
        levels: { "visual-expression": level },
      });
      // Portfolio weighs visual expression alone, and the reference rates it moderate.
      const result = buildComparison([reference, unrated], "portfolio");

      expect(rowFor(result, "visual-expression")).toMatchObject({
        comparable: false,
        differs: false,
      });
      expect(result.tradeOffs).toEqual([]);
      expect(noTradeOffMessage(result)).toBe(TOO_FEW_CRITERIA);
    },
  );

  it("never turns unrated criteria into a reason to choose or avoid a direction", () => {
    COMPARISON_CONTEXTS.forEach((context) => {
      const text = guidanceText(buildComparison([reference, partial], context), partial.id);

      USABILITY_AND_ACCESSIBILITY_CLAUSES.forEach((clause) => {
        expect(text).not.toContain(clause);
      });
    });

    // The same clauses do appear for the direction that has those levels.
    expect(guidanceText(buildComparison([reference, partial], "general"), reference.id))
      .toContain("users need an effortless task flow");
  });

  it.each<[string, ProductType]>([
    ["not evaluated", "dashboard-admin"],
    ["absent", "documentation"],
  ])("treats an %s product fit as missing research, not as a fit level", (_, productType) => {
    const result = buildComparison([reference, partial], productType);

    expect(result.styles[1]?.contextFit).toMatchObject({
      styleId: partial.id,
      level: "not-evaluated",
      isMissing: true,
    });
    expect(result.productFit?.cells[1]).toMatchObject({
      level: "not-evaluated",
      isMissing: true,
    });
    expect(result.guidance[1]).toMatchObject({ basis: "characteristics", reason: null });
    expect(result.guidance[0]).toMatchObject({ basis: "product-fit" });
    expect(result.missingData[0]?.items).toContainEqual({ kind: "product-fit", productType });
  });
});
