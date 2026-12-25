const BN = "০১২৩৪৫৬৭৮৯";

export const toLatinDigits = (s: string) => s.replace(/[০-৯]/g, (d) => String(BN.indexOf(d)));
export const toBanglaDigits = (s: string | number) => String(s).replace(/[0-9]/g, (d) => BN[Number(d)]);

/** For labels: "1024 px" becomes "১০২৪ px", names such as MP3, A4 and #2638ff stay as they are. */
export const localizeLabel = (s: string) => s.replace(/(?<![A-Za-z#][A-Za-z0-9-]*)[0-9]/g, (d) => BN[Number(d)]);

/** What may stay in a number field while someone types: Latin digits, one leading minus, one point. */
export function cleanNumber(s: string, { decimal = true, negative = true } = {}): string {
  const plain = toLatinDigits(s);
  const minus = negative && /^\s*[-−]/.test(plain) ? "-" : "";
  const [whole, ...rest] = plain.replace(/[^0-9.]/g, "").split(".");
  if (!decimal) return minus + whole;
  return minus + whole + (rest.length > 0 ? `.${rest.join("")}` : "");
}

/** Page ranges such as 1-3, 5, 8- */
export const cleanRange = (s: string) => toLatinDigits(s).replace(/[^0-9,\-\s]/g, "");
