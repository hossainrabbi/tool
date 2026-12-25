export interface DiffLine {
  status: "same" | "added" | "removed";
  text: string;
}

/** Above this many line pairs the comparison table gets too large for a browser tab. */
const MAX_CELLS = 9_000_000;

/** Line diff based on the longest common subsequence. Returns null if the input is too large. */
export function diffLines(before: string, after: string): DiffLine[] | null {
  const a = before.split(/\r?\n/);
  const b = after.split(/\r?\n/);
  let head = 0;
  while (head < a.length && head < b.length && a[head] === b[head]) head++;
  let tail = 0;
  while (tail < a.length - head && tail < b.length - head && a[a.length - 1 - tail] === b[b.length - 1 - tail]) tail++;

  const am = a.slice(head, a.length - tail);
  const bm = b.slice(head, b.length - tail);
  const w = bm.length + 1;
  if ((am.length + 1) * w > MAX_CELLS) return null;

  const table = new Uint32Array((am.length + 1) * w);
  for (let i = am.length - 1; i >= 0; i--) {
    for (let j = bm.length - 1; j >= 0; j--) {
      table[i * w + j] =
        am[i] === bm[j]
          ? table[(i + 1) * w + j + 1] + 1
          : Math.max(table[(i + 1) * w + j], table[i * w + j + 1]);
    }
  }

  const same = (text: string): DiffLine => ({ status: "same", text });
  const out: DiffLine[] = a.slice(0, head).map(same);
  let i = 0;
  let j = 0;
  while (i < am.length || j < bm.length) {
    if (i < am.length && j < bm.length && am[i] === bm[j]) {
      out.push(same(am[i++]));
      j++;
    } else if (j >= bm.length || (i < am.length && table[(i + 1) * w + j] >= table[i * w + j + 1])) {
      out.push({ status: "removed", text: am[i++] });
    } else {
      out.push({ status: "added", text: bm[j++] });
    }
  }
  return [...out, ...a.slice(a.length - tail).map(same)];
}
