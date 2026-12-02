export interface ByteRange {
  start: number;
  /** Inclusive. */
  end: number;
}

/**
 * Parses a single-range `Range: bytes=...` header against a file size.
 * Returns null when the header is malformed or the range cannot be satisfied.
 */
export function parseRangeHeader(
  header: string,
  sizeBytes: number,
): ByteRange | null {
  const match = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
  if (!match || (match[1] === '' && match[2] === '')) return null;
  let start: number;
  let end: number;
  if (match[1] === '') {
    // "-N" asks for the last N bytes.
    start = Math.max(sizeBytes - Number(match[2]), 0);
    end = sizeBytes - 1;
  } else {
    start = Number(match[1]);
    end =
      match[2] === ''
        ? sizeBytes - 1
        : Math.min(Number(match[2]), sizeBytes - 1);
  }
  if (start >= sizeBytes || start > end) return null;
  return { start, end };
}
