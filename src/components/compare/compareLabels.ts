const NO_BREAK_SPACE = String.fromCharCode(0xa0);
const SOFT_HYPHEN = String.fromCharCode(0xad);

/**
 * Keeps the slash in names such as "Skeuomorphism / Realistic UI" on the first
 * line when the name wraps. Display only; the text reads the same.
 */
export function formatStyleName(name: string): string {
  return name.split(" / ").join(NO_BREAK_SPACE + "/ ");
}

/**
 * For the narrow two-column direction chips: a soft hyphen before "morphism"
 * lets "Glassmorphism" break as "Glass-morphism" instead of at an arbitrary
 * letter. The hyphen only renders when the line actually breaks there.
 */
export function formatChipName(name: string): string {
  return formatStyleName(name).replace(/\B(?=morphism)/g, SOFT_HYPHEN);
}
