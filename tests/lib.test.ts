import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { TOOL_AKA } from "../src/config/tool-aka.ts";
import { CATEGORY_SEO, TOOL_SEO } from "../src/config/tool-seo.ts";
import { CATEGORY_SEO_BN, TOOL_SEO_BN } from "../src/config/tool-seo-bn.ts";
import { barePath, localePath } from "../src/lib/i18n/paths.ts";
import { bijoyToUnicode, unicodeToBijoy } from "../src/lib/bijoy-unicode.ts";
import * as calc from "../src/lib/calculators.ts";
import * as color from "../src/lib/color.ts";
import * as dates from "../src/lib/dates.ts";
import { cleanNumber, cleanRange, localizeLabel } from "../src/lib/digits.ts";
import { diffLines } from "../src/lib/diff.ts";
import { numberToBanglaWords, numberToEnglishWords } from "../src/lib/number-to-bangla-words.ts";
import * as subs from "../src/lib/subtitles.ts";
import * as text from "../src/lib/text.ts";

const day = (s: string) => dates.parseDay(s)!;
const nukta = (s: string) =>
  s.replace(/\u09A1\u09BC/g, "\u09DC").replace(/\u09A2\u09BC/g, "\u09DD").replace(/\u09AF\u09BC/g, "\u09DF");

test("bijoy: known SutonnyMJ text", () => {
  const u = nukta("আমার সোনার বাংলা, আমি তোমায় ভালোবাসি।");
  const b = "Avgvi †mvbvi evsjv, Avwg †Zvgvq fv‡jvevwm|";
  assert.equal(bijoyToUnicode(b), u);
  assert.equal(unicodeToBijoy(u), b.replace(/‡/g, "†"));
  assert.equal(unicodeToBijoy("বিদ্যা"), "we`¨v");
  assert.equal(bijoyToUnicode("Kg©"), "কর্ম");
  assert.equal(bijoyToUnicode("we‡k¦i"), "বিশ্বের");
});

test("bijoy: round trip keeps conjuncts, reph and vowel signs", () => {
  for (const s of [
    "কর্ম ধর্মীয় সূর্য কার্যালয় কর্তৃপক্ষ নির্বাচন",
    "শিক্ষা প্রতিষ্ঠান বিজ্ঞান স্বাধীনতা রাষ্ট্র ঐতিহ্য",
    "ব্যক্তি রূপ গুরুত্বপূর্ণ বৃদ্ধি শ্রেষ্ঠ উদ্যোগ",
    "মন্ত্রণালয় চাঁদ কৌশল বড় আষাঢ় হঠাৎ দুঃখ পৌঁছে",
    "স্কুল পর্যন্ত সংস্কৃতি উজ্জ্বল উচ্ছ্বাস লক্ষ্মী ২০২৬",
    "বিশ্ববিদ্যালয় প্রেসক্লাব সম্ভ্রম ট্রেন গ্রীষ্ম",
  ]) {
    assert.equal(bijoyToUnicode(unicodeToBijoy(s)), nukta(s));
  }
});

test("age: month ends, leap days and future dates", () => {
  const span = (a: string, b: string) => {
    const s = dates.spanBetween(day(a), day(b));
    return s && [s.years, s.months, s.days];
  };
  assert.deepEqual(span("2000-01-31", "2000-03-01"), [0, 1, 1]);
  assert.deepEqual(span("2000-02-29", "2026-02-28"), [26, 0, 0]);
  assert.deepEqual(span("1995-12-24", "2026-12-24"), [31, 0, 0]);
  assert.deepEqual(span("1995-12-25", "2026-12-24"), [30, 11, 29]);
  assert.equal(span("2027-01-01", "2026-12-24"), null);
  assert.equal(dates.parseDay("2026-02-30"), null);
  assert.equal(dates.daysToBirthday(day("2000-02-29"), day("2026-02-28")), 0);
});

test("bangla calendar", () => {
  const bn = (s: string) => {
    const d = dates.toBanglaDate(day(s));
    return `${d.day} ${d.month} ${d.year}`;
  };
  assert.equal(bn("2026-04-14"), "1 বৈশাখ 1433");
  assert.equal(bn("2026-04-13"), "30 চৈত্র 1432");
  assert.equal(bn("2026-02-21"), "8 ফাল্গুন 1432");
  assert.equal(bn("2026-12-16"), "1 পৌষ 1433");
  assert.equal(bn("2026-03-26"), "12 চৈত্র 1432");
  assert.equal(bn("2024-02-29"), "16 ফাল্গুন 1430");
});

test("working days skip Friday and Saturday", () => {
  assert.equal(dates.workingDays(day("2026-12-20"), day("2026-12-27"), [5, 6]), 5);
});

test("subtitles: SRT, VTT, short timestamps, numeric lines", () => {
  const vtt = "WEBVTT - title\nKind: captions\n\n00:01.500 --> 00:03.000 align:start\nHello\n\n1:00:00.000 --> 1:00:01.000\n2024\n";
  const cues = subs.parseSubtitles(vtt);
  assert.deepEqual(cues.map((c) => [c.startMs, c.endMs, c.text]), [
    [1500, 3000, "Hello"],
    [3600000, 3601000, "2024"],
  ]);
  assert.equal(subs.toPlainText(cues), "Hello\n2024");
  const srt = subs.toSrt(subs.processCues(cues, { shiftMs: -1000 }));
  assert.match(srt, /^1\n00:00:00,500 --> 00:00:02,000\nHello\n/);
  assert.deepEqual(subs.parseSubtitles(subs.toSrt(cues)), cues);
  assert.equal(subs.processCues(cues, { shiftMs: -5000 }).length, 1);
});

test("diff finds an inserted line instead of marking everything changed", () => {
  const d = diffLines("a\nb\nc", "x\na\nb\nc")!;
  assert.deepEqual(d.map((l) => l.status), ["added", "same", "same", "same"]);
  assert.deepEqual(diffLines("a\n\nb", "a\nb")!.map((l) => l.status), ["same", "removed", "same"]);
});

test("number to words", () => {
  assert.equal(numberToBanglaWords(12500), "বারো হাজার পাঁচ শত টাকা মাত্র");
  assert.equal(numberToBanglaWords(1234567890), "এক শত তেইশ কোটি পঁয়তাল্লিশ লক্ষ সাতষট্টি হাজার আট শত নব্বই টাকা মাত্র");
  assert.equal(numberToBanglaWords(10.5), "দশ টাকা পঞ্চাশ পয়সা মাত্র");
  assert.equal(numberToEnglishWords(100001), "One Lakh One Taka Only");
  assert.equal(numberToEnglishWords(12000000000), "One Thousand Two Hundred Crore Taka Only");
});

test("calculators", () => {
  assert.equal(calc.emi(100000, 10, 12).monthly.toFixed(2), "8791.59");
  assert.equal(calc.emi(1200, 0, 12).monthly, 100);
  assert.equal(calc.schoolGpa(["A+", "A+", "A", "A", "A-", "B"], "A").toFixed(2), "4.42");
  assert.equal(calc.schoolGpa(["A+", "F"], "A+"), 0);
  assert.equal(calc.schoolGpa(["A+", "A+"], "A+"), 5);
  assert.equal(calc.cgpa([{ credit: 3, point: 4 }, { credit: 1, point: 2 }]), 3.5);
  assert.equal(calc.bmi(70, 175).toFixed(1), "22.9");
  assert.equal(calc.convertUnit("land", 1, "bigha", "katha"), 20);
  assert.equal(calc.convertUnit("land", 1, "acre", "decimal").toFixed(6), "100.000000");
  assert.equal(calc.convertUnit("temperature", 100, "c", "f"), 212);
  assert.equal(calc.convertUnit("weight", 1, "bhori", "ana").toFixed(6), "16.000000");
  assert.equal(calc.takaFormat(1234567), "12,34,567");
});

test("color", () => {
  assert.deepEqual(color.parseColor("#0af"), [0, 170, 255]);
  assert.deepEqual(color.parseColor("hsl(120, 100%, 50%)"), [0, 255, 0]);
  assert.deepEqual(color.rgbToHsl(255, 0, 0), [0, 100, 50]);
  assert.equal(color.parseColor("nope"), null);
  assert.equal(color.contrastRatio([0, 0, 0], [255, 255, 255]), 21);
});

test("text helpers", () => {
  assert.equal(text.camelCase("Hello world-foo_bar"), "helloWorldFooBar");
  assert.equal(text.snakeCase("helloWorld Foo"), "hello_world_foo");
  assert.equal(text.titleCase("don't STOP me"), "Don't Stop Me");
  assert.equal(text.decodeBase64(text.encodeBase64("আমার সোনার বাংলা")), "আমার সোনার বাংলা");
  assert.equal(text.decodeBase64(text.encodeBase64("??>>~~", true)), "??>>~~");
  assert.throws(() => text.decodeBase64("%%%"));
  const s = text.textStats("আমি বাংলায় গান গাই। Version 2.5 is out!");
  assert.equal(s.words, 8);
  assert.equal(s.sentences, 2);
  assert.equal(text.textStats("ক্ষ").chars, 1);
  assert.equal(text.wifiPayload("WPA", 'My;Net', 'a:b"c'), 'WIFI:T:WPA;S:My\\;Net;P:a\\:b\\"c;;');
  for (let i = 0; i < 200; i++) {
    const p = text.generatePassword(8, { upper: true, lower: true, digits: true, symbols: true, clear: true });
    assert.match(p, /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[^A-Za-z\d]).{8}$/);
    assert.doesNotMatch(p, /[0Oo1lI|]/);
  }
});

test("page ranges", async () => {
  const { parsePageRanges } = await import("../src/lib/page-range.ts");
  assert.deepEqual(parsePageRanges("1-3, 5, 8-", 9), [[0, 1, 2], [4], [7, 8]]);
  assert.deepEqual(parsePageRanges("২-৩", 3), [[1, 2]]);
  for (const bad of ["", "0", "4-2", "1-99", "a"]) assert.equal(parsePageRanges(bad, 9), null);
});

test("typed dates", () => {
  assert.equal(dates.parseTypedDay("5/3/1999"), "1999-03-05");
  assert.equal(dates.parseTypedDay("২৯-০২-২০০০"), "2000-02-29");
  assert.equal(dates.parseTypedDay("31/02/2024"), null);
  assert.equal(dates.parseTypedDay("1/1/99"), null);
  assert.equal(dates.dayToIso(dates.isoToLocalDate("2026-12-31")!), "2026-12-31");
});

test("color picker keeps colors exact", () => {
  for (const c of [[0, 0, 0], [255, 255, 255], [38, 56, 255], [13, 122, 91], [200, 200, 199]] as color.Rgb[]) assert.deepEqual(color.hsvToRgb(...color.rgbToHsv(...c)), c);
});

test("every tool has its own search text of a usable length", () => {
  const ids = [...readFileSync(new URL("../src/config/tools.ts", import.meta.url), "utf8").matchAll(/^  tool\("\w+", "([\w-]+)"/gm)].map((m) => m[1]);
  for (const list of [TOOL_SEO, TOOL_SEO_BN, TOOL_AKA]) assert.deepEqual(Object.keys(list).sort(), ids.sort());
  assert.equal(new Set(Object.values(TOOL_SEO_BN).map((x) => x[0])).size, ids.length);
  for (const [id, [title, description]] of [...Object.entries(TOOL_SEO), ...Object.entries(CATEGORY_SEO), ...Object.entries(TOOL_SEO_BN), ...Object.entries(CATEGORY_SEO_BN)]) {
    assert.ok(title.length <= 52, `${id} title ${title.length}`);
    assert.ok(description.length >= 80 && description.length <= 160, `${id} description ${description.length}`);
  }
  const all = Object.values(TOOL_SEO);
  assert.equal(new Set(all.map((s) => s[0])).size, all.length);
});

test("number fields accept Bangla digits and clean up typing", () => {
  assert.equal(cleanNumber("১২৩.৫"), "123.5");
  assert.equal(cleanNumber("1.2.3"), "1.23");
  assert.equal(cleanNumber("-৫"), "-5");
  assert.equal(cleanNumber("-5", { negative: false }), "5");
  assert.equal(cleanNumber("12.", { decimal: true }), "12.");
  assert.equal(cleanNumber("12.5", { decimal: false }), "12");
  assert.equal(cleanNumber("1,00,000 tk"), "100000");
  assert.equal(cleanRange("১-৩, ৫x, 8-"), "1-3, 5, 8-");
  assert.equal(localizeLabel("1024 px"), "১০২৪ px");
  assert.equal(localizeLabel("A4 MP3 #2638ff SHA-256"), "A4 MP3 #2638ff SHA-256");
  assert.equal(localizeLabel("A+ (5.00)"), "A+ (৫.০০)");
});

test("typed times", () => {
  assert.equal(dates.parseTypedTime("9:05"), "09:05:00");
  assert.equal(dates.parseTypedTime("23:59:59"), "23:59:59");
  assert.equal(dates.parseTypedTime("24:00"), null);
  assert.equal(dates.parseTypedTime("9:5"), null);
});

test("language addresses", () => {
  assert.equal(localePath("bn", "/"), "/bn");
  assert.equal(localePath("bn", "/tools/pdf-merge"), "/bn/tools/pdf-merge");
  assert.equal(localePath("en", "/tools/pdf-merge"), "/tools/pdf-merge");
  assert.equal(barePath("/bn"), "/");
  assert.equal(barePath("/bn/tools/pdf-merge"), "/tools/pdf-merge");
  assert.equal(barePath("/bnx"), "/bnx");
});
