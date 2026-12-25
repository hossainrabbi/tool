import { toLatinDigits } from "./digits.ts";
const DAY = 86_400_000;

/** Parses YYYY-MM-DD as a UTC day, so results never depend on the visitor's timezone. */
export function parseDay(iso: string): Date | null {
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return null;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return d.getUTCMonth() === +m[2] - 1 ? d : null;
}

/** Today's date in the visitor's own timezone as YYYY-MM-DD. */
export function todayIso(now = new Date()): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}`;
}

function addMonths(d: Date, months: number): Date {
  const y = d.getUTCFullYear();
  const m = d.getUTCMonth() + months;
  const last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  return new Date(Date.UTC(y, m, Math.min(d.getUTCDate(), last)));
}

export function daysBetween(a: Date, b: Date): number {
  return Math.round((b.getTime() - a.getTime()) / DAY);
}

export interface Span {
  years: number;
  months: number;
  days: number;
  totalDays: number;
}

export function spanBetween(from: Date, to: Date): Span | null {
  if (to < from) return null;
  let months =
    (to.getUTCFullYear() - from.getUTCFullYear()) * 12 + (to.getUTCMonth() - from.getUTCMonth());
  if (addMonths(from, months) > to) months--;
  return {
    years: Math.floor(months / 12),
    months: months % 12,
    days: daysBetween(addMonths(from, months), to),
    totalDays: daysBetween(from, to),
  };
}

/** Days after `from` up to and including `to` that are not weekly holidays (0 = Sunday). */
export function workingDays(from: Date, to: Date, weekend: number[]): number {
  let n = 0;
  for (let t = from.getTime() + DAY; t <= to.getTime(); t += DAY) {
    if (!weekend.includes(new Date(t).getUTCDay())) n++;
  }
  return n;
}

/** Days until the next birthday (0 on the day itself). */
export function daysToBirthday(dob: Date, on: Date): number {
  for (let y = on.getUTCFullYear(); ; y++) {
    const next = addMonths(dob, (y - dob.getUTCFullYear()) * 12);
    if (next >= on) return daysBetween(on, next);
  }
}

const BN_MONTHS = ["বৈশাখ", "জ্যৈষ্ঠ", "আষাঢ়", "শ্রাবণ", "ভাদ্র", "আশ্বিন", "কার্তিক", "অগ্রহায়ণ", "পৌষ", "মাঘ", "ফাল্গুন", "চৈত্র"];

/** Bangla date using the calendar Bangladesh has followed since 2019 (1426). */
export function toBanglaDate(d: Date): { day: number; month: string; year: number } {
  const y = d.getUTCFullYear();
  const newYear = (year: number) => new Date(Date.UTC(year, 3, 14));
  const startYear = d >= newYear(y) ? y : y - 1;
  // Falgun falls in the next Gregorian year and gets the leap day.
  const g = startYear + 1;
  const leap = (g % 4 === 0 && g % 100 !== 0) || g % 400 === 0;
  const lengths = [31, 31, 31, 31, 31, 31, 30, 30, 30, 30, leap ? 30 : 29, 30];
  let left = daysBetween(newYear(startYear), d);
  let i = 0;
  while (left >= lengths[i]) left -= lengths[i++];
  return { day: left + 1, month: BN_MONTHS[i], year: startYear - 593 };
}

/** Calendar widgets work with local dates; these two convert without shifting the day. */
export function isoToLocalDate(iso: string): Date | null {
  const d = parseDay(iso);
  return d && new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
}
export const dayToIso = todayIso;

/** Reads a date typed as day/month/year (or YYYY-MM-DD), with Bangla or English digits. */
export function parseTypedDay(input: string): string | null {
  const s = toLatinDigits(input.trim());
  const dmy = s.match(/^(\d{1,2})[\s/.-]+(\d{1,2})[\s/.-]+(\d{4})$/);
  const iso = dmy ? `${dmy[3]}-${dmy[2].padStart(2, "0")}-${dmy[1].padStart(2, "0")}` : s;
  return parseDay(iso) ? iso : null;
}

/** "9:05" or "09:05:30" to HH:MM:SS; null while incomplete or impossible. */
export function parseTypedTime(input: string): string | null {
  const m = input.trim().match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/);
  if (!m || Number(m[1]) > 23 || Number(m[2]) > 59 || Number(m[3] ?? 0) > 59) return null;
  return `${m[1].padStart(2, "0")}:${m[2]}:${m[3] ?? "00"}`;
}
