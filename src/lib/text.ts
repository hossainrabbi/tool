export function titleCase(s: string): string {
  return s.toLowerCase().replace(/(^|[\s([{"“‘-])(\p{L})/gu, (_, p: string, c: string) => p + c.toUpperCase());
}

export function sentenceCase(s: string): string {
  return s.toLowerCase().replace(/(^\s*|[.!?]\s+|\n\s*)(\p{L})/gu, (_, p: string, c: string) => p + c.toUpperCase());
}

/** Splits identifiers and phrases into words: "helloWorld foo-bar" -> hello World foo bar. */
function words(line: string): string[] {
  return line
    .replace(/(\p{Ll}|\p{N})(\p{Lu})/gu, "$1 $2")
    .split(/[^\p{L}\p{M}\p{N}]+/u)
    .filter(Boolean);
}

const perLine = (fn: (w: string[]) => string) => (s: string) =>
  s.split("\n").map((l) => fn(words(l))).join("\n");
const cap = (w: string) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();

export const camelCase = perLine((w) => w.map((x, i) => (i ? cap(x) : x.toLowerCase())).join(""));
export const pascalCase = perLine((w) => w.map(cap).join(""));
export const snakeCase = perLine((w) => w.map((x) => x.toLowerCase()).join("_"));
export const kebabCase = perLine((w) => w.map((x) => x.toLowerCase()).join("-"));

export function cleanSpaces(s: string): string {
  return s
    .replace(/[\u200B\uFEFF]/g, "")
    .replace(/[^\S\n]+/g, " ")
    .replace(/ ?\n ?/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function textStats(s: string) {
  const trimmed = s.trim();
  const words = trimmed ? trimmed.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length : 0;
  const Seg = typeof Intl !== "undefined" && "Segmenter" in Intl ? new Intl.Segmenter("bn", { granularity: "grapheme" }) : null;
  const count = (t: string) => (Seg ? Array.from(Seg.segment(t)).length : Array.from(t).length);
  return {
    words,
    chars: count(s),
    charsNoSpace: count(s.replace(/\s/g, "")),
    sentences: trimmed.split(/[.!?।]+(?:\s|$)/).filter((x) => /[\p{L}\p{N}]/u.test(x)).length,
    paragraphs: trimmed ? trimmed.split(/\n\s*\n/).length : 0,
    readMin: words ? Math.max(1, Math.round(words / 200)) : 0,
  };
}

export function encodeBase64(text: string, urlSafe = false): string {
  let bin = "";
  for (const b of new TextEncoder().encode(text)) bin += String.fromCharCode(b);
  const out = btoa(bin);
  return urlSafe ? out.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "") : out;
}

/** Accepts standard, URL-safe and data-URL input. Throws when it is not Base64 text. */
export function decodeBase64(input: string): string {
  const body = input.trim().replace(/^data:[^,]*;base64,/i, "").replace(/\s/g, "").replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(body.replace(/=+$/, ""));
  return new TextDecoder("utf-8", { fatal: true }).decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}

export interface PasswordOptions {
  upper: boolean;
  lower: boolean;
  digits: boolean;
  symbols: boolean;
  /** Leaves out characters that look alike: 0 O o 1 l I | */
  clear?: boolean;
}

/** Unbiased random index from the Web Crypto generator. */
function randomIndex(max: number): number {
  const limit = Math.floor(0x100000000 / max) * max;
  const buf = new Uint32Array(1);
  do crypto.getRandomValues(buf);
  while (buf[0] >= limit);
  return buf[0] % max;
}

export function generatePassword(length: number, opts: PasswordOptions): string {
  const strip = (s: string) => (opts.clear ? s.replace(/[0Oo1lI|]/g, "") : s);
  const sets = [
    opts.upper && "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
    opts.lower && "abcdefghijklmnopqrstuvwxyz",
    opts.digits && "0123456789",
    opts.symbols && "!@#$%^&*()-_=+[]{};:,.?",
  ]
    .filter((s): s is string => Boolean(s))
    .map(strip);
  if (sets.length === 0) return "";
  const all = sets.join("");
  // One from each chosen set, the rest from all, then shuffled.
  const chars = sets.map((s) => s[randomIndex(s.length)]);
  while (chars.length < length) chars.push(all[randomIndex(all.length)]);
  for (let i = chars.length - 1; i > 0; i--) {
    const j = randomIndex(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.slice(0, length).join("");
}

/** Escapes the characters that have a meaning in Wi-Fi QR codes. */
export function wifiPayload(type: "WPA" | "WEP" | "nopass", ssid: string, password: string): string {
  const esc = (s: string) => s.replace(/([\\;,:"])/g, "\\$1");
  return `WIFI:T:${type};S:${esc(ssid)};${type === "nopass" ? "" : `P:${esc(password)};`};`;
}
