const BN_ONES = [
  "",
  "এক",
  "দুই",
  "তিন",
  "চার",
  "পাঁচ",
  "ছয়",
  "সাত",
  "আট",
  "নয়",
  "দশ",
  "এগারো",
  "বারো",
  "তেরো",
  "চৌদ্দ",
  "পনেরো",
  "ষোল",
  "সতেরো",
  "আঠারো",
  "উনিশ",
  "বিশ",
  "একুশ",
  "বাইশ",
  "তেইশ",
  "চব্বিশ",
  "পঁচিশ",
  "ছাব্বিশ",
  "সাতাশ",
  "আটাশ",
  "উনত্রিশ",
  "ত্রিশ",
  "একত্রিশ",
  "বত্রিশ",
  "তেত্রিশ",
  "চৌত্রিশ",
  "পঁয়ত্রিশ",
  "ছত্রিশ",
  "সাঁইত্রিশ",
  "আটত্রিশ",
  "উনচল্লিশ",
  "চল্লিশ",
  "একচল্লিশ",
  "বিয়াল্লিশ",
  "তেতাল্লিশ",
  "চুয়াল্লিশ",
  "পঁয়তাল্লিশ",
  "ছেচল্লিশ",
  "সাতচল্লিশ",
  "আটচল্লিশ",
  "উনপঞ্চাশ",
  "পঞ্চাশ",
  "একান্ন",
  "বায়ান্ন",
  "তিপ্পান্ন",
  "চুয়ান্ন",
  "পঞ্চান্ন",
  "ছাপ্পান্ন",
  "সাতান্ন",
  "আটান্ন",
  "উনষাট",
  "ষাট",
  "একষট্টি",
  "বাষট্টি",
  "তেষট্টি",
  "চৌষট্টি",
  "পঁয়ষট্টি",
  "ছেষট্টি",
  "সাতষট্টি",
  "আটষট্টি",
  "উনসত্তর",
  "সত্তর",
  "একাত্তর",
  "বাহাত্তর",
  "তিয়াত্তর",
  "চুয়াত্তর",
  "পঁচাত্তর",
  "ছিয়াত্তর",
  "সাতাত্তর",
  "আটাত্তর",
  "উনআশি",
  "আশি",
  "একাশি",
  "বিরাশি",
  "তিরাশি",
  "চুরাশি",
  "পঁচাশি",
  "ছিয়াশি",
  "সাতাশি",
  "আটাশি",
  "উননব্বই",
  "নব্বই",
  "একানব্বই",
  "বিরানব্বই",
  "তিরানব্বই",
  "চুরানব্বই",
  "পঁচানব্বই",
  "ছিয়ানব্বই",
  "সাতানব্বই",
  "আটানব্বই",
  "নিরানব্বই",
];

function banglaInteger(n: number): string {
  const parts: string[] = [];
  let rem = n;
  const crore = Math.floor(rem / 10000000);
  if (crore > 0) {
    // Above 99 crore the crore part is itself read as a full number.
    parts.push(`${banglaInteger(crore)} কোটি`);
    rem %= 10000000;
  }
  for (const [size, name] of [[100000, "লক্ষ"], [1000, "হাজার"], [100, "শত"]] as const) {
    const count = Math.floor(rem / size);
    if (count > 0) parts.push(`${BN_ONES[count]} ${name}`);
    rem %= size;
  }
  if (rem > 0) parts.push(BN_ONES[rem]);
  return parts.join(" ");
}

/** Splits an amount into whole taka and poisha. */
function splitAmount(amount: number): [number, number] {
  const poisha = Math.round(Math.abs(Number.isFinite(amount) ? amount : 0) * 100);
  return [Math.floor(poisha / 100), poisha % 100];
}

/** Converts an amount into Bengali words (টাকা কথায়) with কোটি, লক্ষ, হাজার, শত grouping. */
export function numberToBanglaWords(amount: number): string {
  const [taka, poisha] = splitAmount(amount);
  return `${taka ? banglaInteger(taka) : "শূন্য"} টাকা${poisha ? ` ${BN_ONES[poisha]} পয়সা` : ""} মাত্র`;
}

const EN_ONES = [
  "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine",
  "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen",
  "Seventeen", "Eighteen", "Nineteen",
];
const EN_TENS = [
  "", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety",
];

function belowThousandEn(n: number): string {
  if (n === 0) return "";
  if (n < 20) return EN_ONES[n];
  if (n < 100) return `${EN_TENS[Math.floor(n / 10)]}${n % 10 ? " " + EN_ONES[n % 10] : ""}`;
  return `${EN_ONES[Math.floor(n / 100)]} Hundred${n % 100 ? " " + belowThousandEn(n % 100) : ""}`;
}

function englishInteger(n: number): string {
  const parts: string[] = [];
  let rem = n;
  const crore = Math.floor(rem / 10000000);
  if (crore > 0) {
    parts.push(`${englishInteger(crore)} Crore`);
    rem %= 10000000;
  }
  for (const [size, name] of [[100000, "Lakh"], [1000, "Thousand"]] as const) {
    const count = Math.floor(rem / size);
    if (count > 0) parts.push(`${belowThousandEn(count)} ${name}`);
    rem %= size;
  }
  if (rem > 0) parts.push(belowThousandEn(rem));
  return parts.join(" ");
}

export function numberToEnglishWords(amount: number): string {
  const [taka, poisha] = splitAmount(amount);
  return `${taka ? englishInteger(taka) : "Zero"} Taka${poisha ? ` and ${belowThousandEn(poisha)} Poisha` : ""} Only`;
}
