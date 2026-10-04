/**
 * The element id named by a URL fragment such as "#criterion-usability".
 * A malformed percent-escape (for example "#100%") must never throw during
 * render or an effect, so it falls back to the raw fragment text.
 */
export function decodeHashId(hash: string): string | null {
  const raw = hash.startsWith("#") ? hash.slice(1) : hash;

  if (!raw) {
    return null;
  }

  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}
