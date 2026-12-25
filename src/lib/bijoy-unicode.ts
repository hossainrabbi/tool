/**
 * Bijoy (ANSI, SutonnyMJ font) <-> Unicode Bengali converter.
 *
 * Bijoy stores text in visual order: the vowel signs ি ে ৈ come before the
 * consonant and reph (র্) comes after it. Conversion is glyph mapping plus reordering.
 */

/** Bijoy glyph -> Unicode, longest sequences first where they overlap. */
const GLYPHS: Array<[string, string]> = [
  // Conjuncts
  ["°", "ক্ক"], ["±", "ক্ট"], ["³", "ক্ত"], ["K¡", "ক্ব"], ["¯Œ", "স্ক্র"], ["µ", "ক্র"], ["K¬", "ক্ল"],
  ["¶", "ক্ষ"], ["·", "ক্স"], ["¸", "গু"], ["»", "গ্ধ"], ["Mœ", "গ্ন"], ["M¥", "গ্ম"], ["M­", "গ্ল"],
  ["¼", "ঙ্ক"], ["•¶", "ঙ্ক্ষ"], ["•L", "ঙ্খ"], ["½", "ঙ্গ"], ["•N", "ঙ্ঘ"],
  ["”P", "চ্চ"], ["”Q", "চ্ছ"], ["”Q¡", "চ্ছ্ব"], ["”T", "চ্ঞ"], ["¾¡", "জ্জ্ব"], ["¾", "জ্জ"],
  ["À", "জ্ঝ"], ["Á", "জ্ঞ"], ["R¡", "জ্ব"], ["Â", "ঞ্চ"], ["Ã", "ঞ্ছ"], ["Ä", "ঞ্জ"], ["Å", "ঞ্ঝ"],
  ["Æ", "ট্ট"], ["U¡", "ট্ব"], ["U¥", "ট্ম"], ["Ç", "ড্ড"], ["È", "ণ্ট"], ["É", "ণ্ঠ"], ["Ê", "ণ্ড"],
  ["Ý", "ন্স"], ["š‘", "ন্তু"], ["Y^", "ণ্ব"], ["Ë¡", "ত্ত্ব"], ["Ë", "ত্ত"], ["Ì", "ত্থ"], ["Z¥", "ত্ম"],
  ["š—¡", "ন্ত্ব"], ["Z¡", "ত্ব"], ["Î", "ত্র"], ["_¡", "থ্ব"], ["˜M", "দ্গ"], ["˜N", "দ্ঘ"], ["Ï", "দ্দ"],
  ["×", "দ্ধ"], ["˜¡", "দ্ব"], ["Ø", "দ্ব"], ["™¢", "দ্ভ"], ["Ù", "দ্ম"], ["aŸ", "ধ্ব"], ["a¥", "ধ্ম"],
  ["›U", "ন্ট"], ["Ú", "ন্ঠ"], ["Û", "ন্ড"], ["šÍ", "ন্ত"], ["š—", "ন্ত"], ["š¿", "ন্ত্র"], ["š’", "ন্থ"],
  ["›`", "ন্দ"], ["›Ø", "ন্দ্ব"], ["Ü", "ন্ধ"], ["bœ", "ন্ন"], ["š^", "ন্ব"], ["b¥", "ন্ম"],
  ["Þ", "প্ট"], ["ß", "প্ত"], ["cœ", "প্ন"], ["à", "প্প"], ["c­", "প্ল"], ["á", "প্স"], ["d¬", "ফ্ল"],
  ["â", "ব্জ"], ["ã", "ব্দ"], ["ä", "ব্ধ"], ["eŸ", "ব্ব"], ["e­", "ব্ল"], ["å", "ভ্র"], ["gœ", "ম্ন"],
  ["¤ú", "ম্প"], ["ç", "ম্ফ"], ["¤^", "ম্ব"], ["¤¢", "ম্ভ"], ["¤£", "ম্ভ্র"], ["¤§", "ম্ম"], ["¤­", "ম্ল"],
  ["i“", "রু"], ["iæ", "রু"], ["iƒ", "রূ"], ["é", "ল্ক"], ["ê", "ল্গ"], ["ë", "ল্ট"], ["ì", "ল্ড"],
  ["í", "ল্প"], ["î", "ল্ফ"], ["j¦", "ল্ব"], ["j¥", "ল্ম"], ["j­", "ল্ল"], ["ï", "শু"], ["ð", "শ্চ"],
  ["kœ", "শ্ন"], ["kø", "শ্ল"], ["k¦", "শ্ব"], ["k¥", "শ্ম"], ["®‹", "ষ্ক"], ["®Œ", "ষ্ক্র"], ["ó", "ষ্ট"],
  ["ô", "ষ্ঠ"], ["ò", "ষ্ণ"], ["®ú", "ষ্প"], ["õ", "ষ্ফ"], ["®§", "ষ্ম"], ["¯‹", "স্ক"], ["÷", "স্ট"],
  ["ö", "স্খ"], ["¯Í", "স্ত"], ["¯—", "স্ত"], ["¯‘", "স্তু"], ["¯¿", "স্ত্র"], ["¯’", "স্থ"], ["mœ", "স্ন"],
  ["¯ú", "স্প"], ["ù", "স্ফ"], ["¯^", "স্ব"], ["¯§", "স্ম"], ["¯­", "স্ল"], ["û", "হু"], ["nè", "হ্ণ"],
  ["ý", "হ্ন"], ["þ", "হ্ম"], ["n¬", "হ্ল"], ["ü", "হৃ"],
  // Independent vowels
  ["Av", "আ"], ["A", "অ"], ["B", "ই"], ["C", "ঈ"], ["D", "উ"], ["E", "ঊ"], ["F", "ঋ"], ["G", "এ"],
  ["H", "ঐ"], ["I", "ও"], ["J", "ঔ"],
  // Consonants
  ["K", "ক"], ["L", "খ"], ["M", "গ"], ["N", "ঘ"], ["O", "ঙ"], ["P", "চ"], ["Q", "ছ"], ["R", "জ"],
  ["S", "ঝ"], ["T", "ঞ"], ["U", "ট"], ["V", "ঠ"], ["W", "ড"], ["X", "ঢ"], ["Y", "ণ"], ["Z", "ত"],
  ["_", "থ"], ["`", "দ"], ["a", "ধ"], ["b", "ন"], ["c", "প"], ["d", "ফ"], ["e", "ব"], ["f", "ভ"],
  ["g", "ম"], ["h", "য"], ["i", "র"], ["j", "ল"], ["k", "শ"], ["l", "ষ"], ["m", "স"], ["n", "হ"],
  ["o", "ড়"], ["p", "ঢ়"], ["q", "য়"], ["r", "ৎ"], ["s", "ং"], ["t", "ঃ"], ["u", "ঁ"],
  // Digits and punctuation
  ["0", "০"], ["1", "১"], ["2", "২"], ["3", "৩"], ["4", "৪"], ["5", "৫"], ["6", "৬"], ["7", "৭"],
  ["8", "৮"], ["9", "৯"], ["|", "।"],
  // Vowel signs
  ["v", "া"], ["w", "ি"], ["x", "ী"], ["z", "ু"], ["y", "ু"], ["“", "ু"], ["–", "ু"], ["~", "ূ"],
  ["ƒ", "ূ"], ["‚", "ূ"], ["„", "ৃ"], ["…", "ৃ"], ["†", "ে"], ["‡", "ে"], ["ˆ", "ৈ"], ["‰", "ৈ"], ["Š", "ৗ"],
  // Joining forms
  ["¨", "্য"], ["ª", "্র"], ["«", "্র"], ["Ö", "্র"], ["¬", "্ল"], ["­", "্ল"], ["ø", "্ল"], ["^", "্ব"],
  ["¡", "্ব"], ["¦", "্ব"], ["Ÿ", "্ব"], ["œ", "্ন"], ["è", "্ণ"], ["¥", "্ম"], ["§", "্ম"], ["¢", "্ভ"],
  ["£", "্ভ্র"], ["ú", "্প"], ["‹", "্ক"], ["Œ", "্ক্র"], ["—", "্ত"], ["Í", "্ত"], ["‘", "্তু"], ["’", "্থ"],
  ["¿", "্ত্র"], ["•", "ঙ্"], ["”", "চ্"], ["˜", "দ্"], ["™", "দ্"], ["š", "ন্"], ["›", "ন্"], ["¤", "ম্"],
  ["®", "ষ্"], ["¯", "স্"], ["&", "্"],
];

const REPH_MARK = "©";
const CONS = "[\\u0995-\\u09B9\\u09DC\\u09DD\\u09DF\\u09CE]";
const CLUSTER = `${CONS}(?:্${CONS})*`;
const PRE = "[িেৈ]";

/** Bengali letters with nukta exist in two encodings; use the single-character one throughout. */
function compose(text: string): string {
  return text
    .replace(/ড\u09BC/g, "\u09DC")
    .replace(/ঢ\u09BC/g, "\u09DD")
    .replace(/য\u09BC/g, "\u09DF")
    .replace(/\u09C7\u09BE/g, "\u09CB")
    .replace(/\u09C7\u09D7/g, "\u09CC");
}

function escapeRe(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function replacer(pairs: Array<[string, string]>): (s: string) => string {
  const map = new Map<string, string>();
  for (const [from, to] of pairs) if (!map.has(from)) map.set(from, to);
  const keys = [...map.keys()].sort((a, b) => b.length - a.length);
  const re = new RegExp(
    // A half form such as "দ্" must not swallow the hasanta of a following ্য or ্র.
    keys.map((k) => escapeRe(k) + (k.length > 1 && k.endsWith("\u09CD") ? "(?![\u09AF\u09B0])" : "")).join("|"),
    "g"
  );
  return (s) => s.replace(re, (m) => map.get(m) ?? m);
}

const composed = GLYPHS.map(([a, b]): [string, string] => [a, compose(b)]);
const decodeGlyphs = replacer(composed);
const encodeGlyphs = replacer([
  // Preferred spellings where several Bijoy glyphs give the same letter
  ["ু", "z"], ["ূ", "~"], ["ৃ", "…"], ["ে", "†"], ["ৈ", "ˆ"], ["রু", "i“"], ["রূ", "iƒ"],
  ["দ্ব", "Ø"], ["ন্ত", "šÍ"], ["স্ত", "¯Í"], ["্র", "ª"], ["্ল", "¬"], ["্ব", "¡"], ["্ম", "¥"],
  ["্ন", "œ"], ["্য", "¨"], ["্ত", "Í"], ["্", "&"],
  ...composed.map(([a, b]): [string, string] => [b, a]),
]);

export function bijoyToUnicode(input: string): string {
  let text = decodeGlyphs(input);
  text = compose(text);
  // A pre-base vowel sign moves behind its whole consonant cluster.
  text = text.replace(new RegExp(`(${PRE})(${CLUSTER})`, "g"), "$2$1");
  // Reph is typed after the cluster (and after any vowel sign already attached).
  text = text.replace(new RegExp(`(${CLUSTER})([া-ৌৗঁ]*)${REPH_MARK}`, "g"), "র্$1$2");
  text = text
    .replace(/\u09C7(\u0981?)\u09BE/g, "\u09CB$1")
    .replace(/\u09C7(\u0981?)\u09D7/g, "\u09CC$1");
  // Chandrabindu is written after the vowel sign in Unicode.
  return text.replace(/ঁ([া-ৌ])/g, "$1ঁ");
}

export function unicodeToBijoy(input: string): string {
  let text = compose(input.normalize("NFC")).replace(/[\u200B-\u200D]/g, "");
  // Split the two-part vowel signs: ো = ে + া, ৌ = ে + ৗ
  text = text.replace(/\u09CB/g, "\u09C7\u09BE").replace(/\u09CC/g, "\u09C7\u09D7");
  // Reph first, so that "র্" is not treated as the start of an ordinary conjunct.
  text = text.replace(new RegExp(`র্(?!য)(${CLUSTER})(${PRE}?)`, "g"), `$2$1${REPH_MARK}`);
  text = text.replace(new RegExp(`(${CLUSTER})(${PRE})`, "g"), "$2$1");
  return encodeGlyphs(text);
}
