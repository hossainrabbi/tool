export function emi(principal: number, yearlyRate: number, months: number) {
  const n = Math.max(1, Math.round(months));
  const r = yearlyRate / 12 / 100;
  const monthly = r > 0 ? (principal * r * (1 + r) ** n) / ((1 + r) ** n - 1) : principal / n;
  return { monthly, total: monthly * n, interest: monthly * n - principal };
}

/** Grade points used for SSC and HSC results in Bangladesh. */
export const SCHOOL_GRADES = { "A+": 5, A: 4, "A-": 3.5, B: 3, C: 2, D: 1, F: 0 } as const;
export type SchoolGrade = keyof typeof SCHOOL_GRADES;

/** The optional (4th) subject adds only what it scores above 2, and the result is capped at 5. */
export function schoolGpa(main: SchoolGrade[], optional: SchoolGrade | null): number {
  if (main.length === 0 || main.includes("F")) return 0;
  const bonus = optional ? Math.max(0, SCHOOL_GRADES[optional] - 2) : 0;
  const sum = main.reduce((s, g) => s + SCHOOL_GRADES[g], 0);
  return Math.min(5, (sum + bonus) / main.length);
}

export function cgpa(rows: Array<{ credit: number; point: number }>): number {
  const credits = rows.reduce((s, r) => s + r.credit, 0);
  return credits > 0 ? rows.reduce((s, r) => s + r.credit * r.point, 0) / credits : 0;
}

export function bmi(kg: number, cm: number): number {
  return kg > 0 && cm > 0 ? kg / (cm / 100) ** 2 : 0;
}

export const GRAMS_PER_BHORI = 11.6638;
export const NISAB_BHORI = { silver: 52.5, gold: 7.5 };

export type UnitGroup = "length" | "weight" | "land" | "volume" | "temperature" | "data" | "speed";
interface Unit {
  id: string;
  en: string;
  bn: string;
  /** Size in the group's base unit; temperature is handled separately. */
  factor: number;
}
const u = (id: string, en: string, bn: string, factor: number): Unit => ({ id, en, bn, factor });
const SQFT = 0.09290304;

export const UNITS: Record<UnitGroup, { en: string; bn: string; units: Unit[] }> = {
  land: {
    en: "Land & area",
    bn: "জমি ও ক্ষেত্রফল",
    units: [
      u("decimal", "Decimal (shotangsho)", "শতাংশ (শতক)", 435.6 * SQFT),
      u("katha", "Katha", "কাঠা", 720 * SQFT),
      u("bigha", "Bigha", "বিঘা", 14400 * SQFT),
      u("acre", "Acre", "একর", 43560 * SQFT),
      u("sqft", "Square foot", "বর্গফুট", SQFT),
      u("sqm", "Square meter", "বর্গমিটার", 1),
      u("hectare", "Hectare", "হেক্টর", 10000),
      u("sqkm", "Square kilometer", "বর্গকিলোমিটার", 1e6),
    ],
  },
  weight: {
    en: "Weight",
    bn: "ওজন",
    units: [
      u("kg", "Kilogram", "কিলোগ্রাম", 1000),
      u("g", "Gram", "গ্রাম", 1),
      u("bhori", "Bhori (tola)", "ভরি (তোলা)", GRAMS_PER_BHORI),
      u("ana", "Ana (gold)", "আনা (সোনা)", GRAMS_PER_BHORI / 16),
      u("rati", "Rati (gold)", "রতি (সোনা)", GRAMS_PER_BHORI / 96),
      u("ser", "Ser", "সের", 933.104),
      u("mon", "Mon (maund)", "মণ", 37324.16),
      u("lb", "Pound", "পাউন্ড", 453.59237),
      u("oz", "Ounce", "আউন্স", 28.349523125),
      u("ton", "Metric ton", "মেট্রিক টন", 1e6),
    ],
  },
  length: {
    en: "Length",
    bn: "দৈর্ঘ্য",
    units: [
      u("m", "Meter", "মিটার", 1),
      u("cm", "Centimeter", "সেন্টিমিটার", 0.01),
      u("mm", "Millimeter", "মিলিমিটার", 0.001),
      u("km", "Kilometer", "কিলোমিটার", 1000),
      u("in", "Inch", "ইঞ্চি", 0.0254),
      u("ft", "Foot", "ফুট", 0.3048),
      u("yd", "Yard (goj)", "গজ", 0.9144),
      u("hat", "Hat (cubit)", "হাত", 0.4572),
      u("mi", "Mile", "মাইল", 1609.344),
    ],
  },
  temperature: {
    en: "Temperature",
    bn: "তাপমাত্রা",
    units: [u("c", "Celsius", "সেলসিয়াস", 1), u("f", "Fahrenheit", "ফারেনহাইট", 1), u("k", "Kelvin", "কেলভিন", 1)],
  },
  volume: {
    en: "Volume",
    bn: "আয়তন",
    units: [
      u("l", "Liter", "লিটার", 1),
      u("ml", "Milliliter", "মিলিলিটার", 0.001),
      u("m3", "Cubic meter", "ঘনমিটার", 1000),
      u("cft", "Cubic foot (CFT)", "ঘনফুট (CFT)", 28.316846592),
      u("gal", "US gallon", "গ্যালন (US)", 3.785411784),
      u("cup", "Cup (US)", "কাপ (US)", 0.2365882365),
    ],
  },
  data: {
    en: "Digital storage",
    bn: "ডিজিটাল স্টোরেজ",
    units: [
      u("b", "Byte", "বাইট", 1),
      u("kb", "KB (1024 B)", "KB (1024 B)", 1024),
      u("mb", "MB", "MB", 1024 ** 2),
      u("gb", "GB", "GB", 1024 ** 3),
      u("tb", "TB", "TB", 1024 ** 4),
      u("mbit", "Megabit", "মেগাবিট", 125000),
    ],
  },
  speed: {
    en: "Speed",
    bn: "গতি",
    units: [
      u("kmh", "km/h", "কিমি/ঘণ্টা", 1 / 3.6),
      u("ms", "m/s", "মিটার/সেকেন্ড", 1),
      u("mph", "mph", "মাইল/ঘণ্টা", 0.44704),
      u("knot", "Knot", "নট", 1852 / 3600),
    ],
  },
};

export function convertUnit(group: UnitGroup, value: number, from: string, to: string): number {
  if (group === "temperature") {
    const c = from === "c" ? value : from === "f" ? ((value - 32) * 5) / 9 : value - 273.15;
    return to === "c" ? c : to === "f" ? (c * 9) / 5 + 32 : c + 273.15;
  }
  const { units } = UNITS[group];
  const f = units.find((x) => x.id === from)?.factor ?? 1;
  const t = units.find((x) => x.id === to)?.factor ?? 1;
  return (value * f) / t;
}

/** Up to 6 significant decimals, without exponent notation or trailing zeros. */
export function tidyNumber(n: number): string {
  if (!Number.isFinite(n)) return "-";
  const decimals = Math.abs(n) >= 1000 ? 2 : Math.abs(n) >= 1 ? 4 : 8;
  return n.toLocaleString("en-US", { maximumFractionDigits: decimals });
}

/** Groups digits the South Asian way: 12,34,567. */
export function takaFormat(n: number, decimals = 0): string {
  return n.toLocaleString("en-IN", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}
