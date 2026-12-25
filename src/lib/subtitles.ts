export interface Cue {
  startMs: number;
  endMs: number;
  text: string;
}

/** Reads "HH:MM:SS,mmm", "MM:SS.mmm" and similar. */
export function parseTimestamp(raw: string): number | null {
  const m = raw.trim().match(/^(?:(\d+):)?(\d{1,2}):(\d{1,2})(?:[.,](\d{1,3}))?/);
  if (!m) return null;
  return (
    Number(m[1] ?? 0) * 3_600_000 +
    Number(m[2]) * 60_000 +
    Number(m[3]) * 1000 +
    Number((m[4] ?? "0").padEnd(3, "0"))
  );
}

export function formatTimestamp(total: number, separator: "," | "."): string {
  const c = Math.max(0, Math.round(total));
  const p = (n: number, w = 2) => String(n).padStart(w, "0");
  return `${p(Math.floor(c / 3_600_000))}:${p(Math.floor((c % 3_600_000) / 60_000))}:${p(
    Math.floor((c % 60_000) / 1000)
  )}${separator}${p(c % 1000, 3)}`;
}

/** Parses SRT and WebVTT. Everything that is not a timed cue is ignored. */
export function parseSubtitles(raw: string): Cue[] {
  const cues: Cue[] = [];
  for (const block of raw.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n").split(/\n[ \t]*\n/)) {
    const lines = block.split("\n");
    const at = lines.findIndex((l) => l.includes("-->"));
    if (at === -1) continue;
    const [a, b] = lines[at].split("-->");
    const startMs = parseTimestamp(a);
    const endMs = parseTimestamp(b);
    if (startMs === null || endMs === null) continue;
    cues.push({ startMs, endMs, text: lines.slice(at + 1).join("\n").trim() });
  }
  return cues;
}

export interface CueOptions {
  shiftMs?: number;
  removeEmpty?: boolean;
  deduplicate?: boolean;
}

export function processCues(cues: Cue[], { shiftMs = 0, removeEmpty, deduplicate }: CueOptions): Cue[] {
  let out = cues;
  if (removeEmpty) out = out.filter((c) => c.text !== "");
  // Only neighbours: the same line may legitimately be spoken again later.
  if (deduplicate) out = out.filter((c, i) => i === 0 || c.text !== out[i - 1].text);
  return out
    .map((c) => ({ ...c, startMs: Math.max(0, c.startMs + shiftMs), endMs: c.endMs + shiftMs }))
    .filter((c) => c.endMs > 0);
}

export function toSrt(cues: Cue[]): string {
  return cues
    .map((c, i) => `${i + 1}\n${formatTimestamp(c.startMs, ",")} --> ${formatTimestamp(c.endMs, ",")}\n${c.text}\n`)
    .join("\n");
}

export function toVtt(cues: Cue[]): string {
  return `WEBVTT\n\n${cues
    .map((c) => `${formatTimestamp(c.startMs, ".")} --> ${formatTimestamp(c.endMs, ".")}\n${c.text}\n`)
    .join("\n")}`;
}

export function toPlainText(cues: Cue[]): string {
  return cues
    .map((c) => c.text.replace(/<[^>]+>/g, "").replace(/\n/g, " ").trim())
    .filter(Boolean)
    .join("\n");
}
