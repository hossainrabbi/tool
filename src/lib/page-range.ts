/** Parses "1-3, 5, 8-" into zero-based page lists, one per comma-separated part. Null if invalid. */
export function parsePageRanges(input: string, total: number): number[][] | null {
  const western = input.replace(/[০-৯]/g, (d) => String("০১২৩৪৫৬৭৮৯".indexOf(d)));
  const parts = western.split(",").map((p) => p.trim()).filter(Boolean);
  const out: number[][] = [];
  for (const part of parts) {
    const m = part.match(/^(\d+)(?:\s*[-–]\s*(\d*))?$/);
    if (!m) return null;
    const from = Number(m[1]);
    const to = m[2] === undefined ? from : m[2] === "" ? total : Number(m[2]);
    if (from < 1 || to < from || to > total) return null;
    out.push(Array.from({ length: to - from + 1 }, (_, i) => from - 1 + i));
  }
  return out.length ? out : null;
}
