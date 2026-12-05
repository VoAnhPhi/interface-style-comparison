/**
 * The `?detail=<kind>:<id>` URL key of the reading pages: one item of the read
 * layer, or `<kind>:all` for every item of a kind in order. The key is the only
 * state of the detail panel, so every value is validated against the ids the
 * page really has before anything renders from it.
 */

export const DETAIL_PARAM = "detail";

export const DETAIL_KINDS = [
  "dna",
  "evaluation",
  "fit",
  "relation",
  "source",
  "movement",
  "transition",
  "term",
] as const;

export type DetailKind = (typeof DETAIL_KINDS)[number];

/** The id that opens every item of a kind. */
export const DETAIL_ALL = "all";

/** Longest value accepted; real values stay well under it. */
export const DETAIL_MAX_LENGTH = 64;

export type DetailRef = { kind: DetailKind; id: string };

/** The ids a page can open, per kind. A kind left out is not available on that page. */
export type DetailIds = Partial<Record<DetailKind, ReadonlySet<string>>>;

const DETAIL_KIND_SET: ReadonlySet<string> = new Set(DETAIL_KINDS);

function isDetailKind(value: string): value is DetailKind {
  return DETAIL_KIND_SET.has(value);
}

/**
 * Reads the key's value. Returns null when there is none, "invalid" when it
 * names no item the page has (the caller removes it and says so without
 * echoing it), or the item.
 */
export function parseDetailParam(value: string | null, ids: DetailIds): DetailRef | "invalid" | null {
  if (value === null || value === "") return null;
  if (value.length > DETAIL_MAX_LENGTH) return "invalid";

  const parts = value.split(":");
  if (parts.length !== 2) return "invalid";

  const [kind, id] = parts;
  if (!isDetailKind(kind) || id === "") return "invalid";

  const kindIds = ids[kind];
  if (!kindIds || (id !== DETAIL_ALL && !kindIds.has(id))) return "invalid";

  return { kind, id };
}

export function formatDetailParam(ref: DetailRef): string {
  return `${ref.kind}:${ref.id}`;
}

export function isSameDetail(first: DetailRef | null, second: DetailRef | null): boolean {
  return first?.kind === second?.kind && first?.id === second?.id;
}

/** The search string with the key set to `ref`, or without the key when `ref` is null; other keys keep their order. */
export function withDetailParam(search: string, ref: DetailRef | null): string {
  const params = new URLSearchParams(search);

  if (ref) params.set(DETAIL_PARAM, formatDetailParam(ref));
  else params.delete(DETAIL_PARAM);

  return toSearch(params);
}

/**
 * A search string from params, with ":" left readable (`?detail=dna:density`):
 * a colon is allowed in a query, and URLSearchParams encodes it only out of caution.
 */
export function toSearch(params: URLSearchParams): string {
  const serialized = params.toString().replace(/%3A/gi, ":");
  return serialized ? `?${serialized}` : "";
}

/** The search string without the key, so two entries that differ only in the open detail compare equal. */
export function withoutDetailParam(search: string): string {
  return withDetailParam(search, null);
}
