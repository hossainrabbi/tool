"use client";

import React, { useState, useSyncExternalStore } from "react";
import { ArrowLeftRight, Cake, CalendarDays, Plus, Trash2 } from "lucide-react";
import { Field, Panel, Segmented, Select, Stat, useL } from "@/components/tools/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { BnNumber } from "@/components/shared/BnNumber";
import {
  GRAMS_PER_BHORI,
  NISAB_BHORI,
  SCHOOL_GRADES,
  UNITS,
  bmi,
  cgpa,
  convertUnit,
  emi,
  schoolGpa,
  takaFormat,
  tidyNumber,
  type SchoolGrade,
  type UnitGroup,
} from "@/lib/calculators";
import { daysToBirthday, parseDay, spanBetween, toBanglaDate, todayIso, workingDays } from "@/lib/dates";
import { useI18n } from "@/lib/i18n/context";
import { numberToBanglaWords, numberToEnglishWords } from "@/lib/number-to-bangla-words";
import { cn } from "@/lib/utils";

/** Reads a number field; empty or invalid input counts as 0, Bangla digits are accepted. */
function num(value: string): number {
  const n = Number(value.replace(/[০-৯]/g, (d) => String("০১২৩৪৫৬৭৮৯".indexOf(d))).replace(/,/g, ""));
  return Number.isFinite(n) ? n : 0;
}

function NumberField({
  label,
  value,
  onChange,
  placeholder = "0",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <Field label={label}>
      <Input inputMode="decimal" value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </Field>
  );
}

function Taka({ value, decimals = 0 }: { value: number; decimals?: number }) {
  return (
    <>
      ৳<BnNumber value={takaFormat(value, decimals)} />
    </>
  );
}

function InWords({ amount }: { amount: number }) {
  const { locale } = useI18n();
  return (
    <p className="text-xs text-muted-foreground">
      {locale === "bn" ? numberToBanglaWords(amount) : numberToEnglishWords(amount)}
    </p>
  );
}

const noop = () => () => {};
function useToday() {
  return useSyncExternalStore(noop, () => todayIso(), () => "");
}

export function AgeCalculatorTool() {
  const L = useL();
  const today = useToday();
  const [dob, setDob] = useState("2000-01-01");
  const [chosen, setChosen] = useState<string | null>(null);
  const target = chosen ?? today;
  const from = parseDay(dob);
  const to = parseDay(target);
  const span = from && to ? spanBetween(from, to) : null;
  const bn = to ? toBanglaDate(to) : null;
  const bnDob = from ? toBanglaDate(from) : null;

  return (
    <Panel>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={L("Date of birth", "জন্মতারিখ")}>
          <Input type="date" value={dob} max={target} onChange={(e) => setDob(e.target.value)} />
        </Field>
        <Field label={L("Age on this date (use the date in the job circular)", "যে তারিখে বয়স চান (সার্কুলারের তারিখ দিন)")}>
          <Input type="date" value={target} onChange={(e) => setChosen(e.target.value)} />
        </Field>
      </div>
      {span && from && to ? (
        <>
          <div className="grid grid-cols-3 gap-3">
            <Stat value={<BnNumber value={span.years} />} label={L("Years", "বছর")} />
            <Stat value={<BnNumber value={span.months} />} label={L("Months", "মাস")} />
            <Stat value={<BnNumber value={span.days} />} label={L("Days", "দিন")} />
          </div>
          <ul className="divide-y divide-border rounded-xl border border-border text-sm">
            <li className="flex items-center justify-between gap-3 px-4 py-3">
              <span className="text-muted-foreground">{L("Total days lived", "মোট দিন")}</span>
              <strong><BnNumber value={span.totalDays.toLocaleString("en-IN")} /></strong>
            </li>
            <li className="flex items-center justify-between gap-3 px-4 py-3">
              <span className="flex items-center gap-2 text-muted-foreground"><Cake className="size-4" />{L("Next birthday in", "পরের জন্মদিন")}</span>
              <strong><BnNumber value={daysToBirthday(from, to)} /> {L("days", "দিন পর")}</strong>
            </li>
            {bnDob && (
              <li className="flex items-center justify-between gap-3 px-4 py-3">
                <span className="text-muted-foreground">{L("Bangla birth date", "বাংলা জন্মতারিখ")}</span>
                <strong><BnNumber forceBengali value={`${bnDob.day} ${bnDob.month} ${bnDob.year}`} /></strong>
              </li>
            )}
            {bn && (
              <li className="flex items-center justify-between gap-3 px-4 py-3">
                <span className="flex items-center gap-2 text-muted-foreground"><CalendarDays className="size-4" />{L("Chosen date in Bangla", "নির্বাচিত দিনের বাংলা তারিখ")}</span>
                <strong><BnNumber forceBengali value={`${bn.day} ${bn.month} ${bn.year}`} /></strong>
              </li>
            )}
          </ul>
        </>
      ) : (
        <p role="alert" className="text-sm text-destructive">
          {L("The date of birth must be before the other date.", "জন্মতারিখ অন্য তারিখের আগে হতে হবে।")}
        </p>
      )}
    </Panel>
  );
}

export function DateDifferenceTool() {
  const L = useL();
  const today = useToday();
  const [a, setA] = useState<string | null>(null);
  const [b, setB] = useState<string | null>(null);
  const [inclusive, setInclusive] = useState(false);
  const from = parseDay(a ?? today);
  const to = parseDay(b ?? today);
  const [start, end] = from && to && from > to ? [to, from] : [from, to];
  const span = start && end ? spanBetween(start, end) : null;
  const extra = inclusive ? 1 : 0;
  const total = (span?.totalDays ?? 0) + extra;
  const startsOnWorkday = start && ![5, 6].includes(start.getUTCDay()) ? extra : 0;

  return (
    <Panel>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={L("From", "শুরু")}>
          <Input type="date" value={a ?? today} onChange={(e) => setA(e.target.value)} />
        </Field>
        <Field label={L("To", "শেষ")}>
          <Input type="date" value={b ?? today} onChange={(e) => setB(e.target.value)} />
        </Field>
      </div>
      <label className="flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
        <input type="checkbox" checked={inclusive} onChange={(e) => setInclusive(e.target.checked)} className="accent-primary" />
        {L("Count the first day too", "প্রথম দিনটিও গণনা করুন")}
      </label>
      {span && start && end && (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Stat value={<BnNumber value={total.toLocaleString("en-IN")} />} label={L("Total days", "মোট দিন")} />
          <Stat value={<BnNumber value={workingDays(start, end, [5, 6]) + startsOnWorkday} />} label={L("Working days (no Fri/Sat)", "কর্মদিবস (শুক্র-শনি বাদে)")} />
          <Stat value={<BnNumber value={`${Math.floor(total / 7)} + ${total % 7}`} />} label={L("Weeks + days", "সপ্তাহ + দিন")} />
          <Stat value={<BnNumber value={`${span.years}/${span.months}/${span.days}`} />} label={L("Years / months / days", "বছর / মাস / দিন")} />
        </div>
      )}
    </Panel>
  );
}

export function FinanceCalculatorTool() {
  const L = useL();
  const [tab, setTab] = useState<"emi" | "vat" | "discount">("emi");
  const [amount, setAmount] = useState("100000");
  const [rate, setRate] = useState("10");
  const [months, setMonths] = useState("12");
  const [vat, setVat] = useState("15");
  const [vatMode, setVatMode] = useState<"add" | "remove">("add");
  const [discount, setDiscount] = useState("10");

  const base = Math.max(0, num(amount));
  const loan = emi(base, Math.max(0, num(rate)), num(months));
  const vatRate = Math.max(0, num(vat)) / 100;
  const net = vatMode === "add" ? base : base / (1 + vatRate);
  const off = (base * Math.min(100, Math.max(0, num(discount)))) / 100;

  return (
    <div className="space-y-5">
      <Segmented
        value={tab}
        onChange={setTab}
        options={[
          { id: "emi", label: L("Loan EMI", "লোনের কিস্তি (EMI)") },
          { id: "vat", label: L("VAT", "ভ্যাট") },
          { id: "discount", label: L("Discount", "ছাড়") },
        ]}
      />
      <Panel>
        <div className="grid gap-4 sm:grid-cols-3">
          <NumberField label={tab === "emi" ? L("Loan amount (৳)", "লোনের পরিমাণ (৳)") : L("Price (৳)", "দাম (৳)")} value={amount} onChange={setAmount} />
          {tab === "emi" && (
            <>
              <NumberField label={L("Yearly interest (%)", "বার্ষিক সুদ (%)")} value={rate} onChange={setRate} />
              <NumberField label={L("Months", "মাস")} value={months} onChange={setMonths} />
            </>
          )}
          {tab === "vat" && (
            <>
              <NumberField label={L("VAT rate (%)", "ভ্যাটের হার (%)")} value={vat} onChange={setVat} />
              <Field label={L("This price", "এই দামে")}>
                <Select value={vatMode} onChange={(e) => setVatMode(e.target.value as "add" | "remove")}>
                  <option value="add">{L("does not include VAT", "ভ্যাট যোগ হয়নি")}</option>
                  <option value="remove">{L("already includes VAT", "ভ্যাটসহ দেওয়া আছে")}</option>
                </Select>
              </Field>
            </>
          )}
          {tab === "discount" && <NumberField label={L("Discount (%)", "ছাড় (%)")} value={discount} onChange={setDiscount} />}
        </div>
        {tab === "emi" && (
          <>
            <div className="grid gap-3 sm:grid-cols-3">
              <Stat value={<Taka value={loan.monthly} />} label={L("Per month", "প্রতি মাসে")} />
              <Stat value={<Taka value={loan.interest} />} label={L("Total interest", "মোট সুদ")} />
              <Stat value={<Taka value={loan.total} />} label={L("Total to pay", "মোট পরিশোধ")} />
            </div>
            <InWords amount={Math.round(loan.monthly)} />
          </>
        )}
        {tab === "vat" && (
          <>
            <div className="grid gap-3 sm:grid-cols-3">
              <Stat value={<Taka value={net} decimals={2} />} label={L("Price without VAT", "ভ্যাট ছাড়া দাম")} />
              <Stat value={<Taka value={net * vatRate} decimals={2} />} label={L("VAT", "ভ্যাট")} />
              <Stat value={<Taka value={net * (1 + vatRate)} decimals={2} />} label={L("Price with VAT", "ভ্যাটসহ দাম")} />
            </div>
            <InWords amount={net * (1 + vatRate)} />
          </>
        )}
        {tab === "discount" && (
          <>
            <div className="grid gap-3 sm:grid-cols-2">
              <Stat value={<Taka value={base - off} decimals={2} />} label={L("You pay", "দিতে হবে")} />
              <Stat value={<Taka value={off} decimals={2} />} label={L("You save", "সাশ্রয়")} />
            </div>
            <InWords amount={base - off} />
          </>
        )}
      </Panel>
    </div>
  );
}

export function PercentageCalculatorTool() {
  const L = useL();
  const [v, setV] = useState({ a: "15", b: "2000", c: "450", d: "600", e: "800", f: "1000" });
  const set = (k: keyof typeof v) => (e: React.ChangeEvent<HTMLInputElement>) => setV({ ...v, [k]: e.target.value });
  const box = (k: keyof typeof v, label: string) => (
    <Input inputMode="decimal" aria-label={label} value={v[k]} onChange={set(k)} className="w-28 text-center" />
  );
  const change = num(v.e) !== 0 ? ((num(v.f) - num(v.e)) / Math.abs(num(v.e))) * 100 : NaN;
  const rows = [
    {
      key: "of",
      body: <>{box("a", L("Percent", "শতাংশ"))} <span>%</span> <span>{L("of", "হলো, মূল সংখ্যা")}</span> {box("b", L("Number", "সংখ্যা"))}</>,
      result: tidyNumber((num(v.a) / 100) * num(v.b)),
      title: L("Percentage of a number", "কোনো সংখ্যার শতাংশ"),
    },
    {
      key: "is",
      body: <>{box("c", L("Part", "অংশ"))} <span>{L("out of", "এর মোট")}</span> {box("d", L("Total", "মোট"))}</>,
      result: num(v.d) !== 0 ? `${tidyNumber((num(v.c) / num(v.d)) * 100)}%` : "-",
      title: L("Marks or share as a percentage", "নম্বর বা অংশকে শতাংশে"),
    },
    {
      key: "change",
      body: <>{L("from", "আগে")} {box("e", L("Old value", "আগের মান"))} <span>{L("to", "এখন")}</span> {box("f", L("New value", "নতুন মান"))}</>,
      result: Number.isFinite(change) ? `${change > 0 ? "+" : ""}${tidyNumber(change)}%` : "-",
      title: L("Increase or decrease", "বৃদ্ধি বা হ্রাস"),
    },
  ];
  return (
    <div className="space-y-4">
      {rows.map((r) => (
        <Panel key={r.key} className="space-y-3">
          <h2 className="text-sm font-semibold">{r.title}</h2>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2 text-sm">{r.body}</div>
            <output className="font-display text-3xl font-bold tabular-nums text-primary"><BnNumber value={r.result} /></output>
          </div>
        </Panel>
      ))}
    </div>
  );
}

export function UnitConverterTool() {
  const L = useL();
  const [group, setGroup] = useState<UnitGroup>("land");
  const [value, setValue] = useState("1");
  const [from, setFrom] = useState("bigha");
  const [to, setTo] = useState("decimal");
  const { units } = UNITS[group];
  const n = num(value);

  return (
    <div className="space-y-5">
      <Segmented
        value={group}
        onChange={(g) => {
          setGroup(g);
          setFrom(UNITS[g].units[0].id);
          setTo(UNITS[g].units[1].id);
        }}
        options={(Object.keys(UNITS) as UnitGroup[]).map((id) => ({ id, label: L(UNITS[id].en, UNITS[id].bn) }))}
      />
      <Panel>
        <div className="grid items-end gap-3 sm:grid-cols-[1fr_1.3fr_auto_1.3fr]">
          <NumberField label={L("Value", "মান")} value={value} onChange={setValue} />
          <Field label={L("From", "থেকে")}>
            <Select value={from} onChange={(e) => setFrom(e.target.value)}>
              {units.map((x) => <option key={x.id} value={x.id}>{L(x.en, x.bn)}</option>)}
            </Select>
          </Field>
          <Button type="button" variant="outline" size="icon" aria-label={L("Swap units", "একক অদলবদল")} onClick={() => { setFrom(to); setTo(from); }}>
            <ArrowLeftRight className="size-4" />
          </Button>
          <Field label={L("To", "যে এককে চান")}>
            <Select value={to} onChange={(e) => setTo(e.target.value)}>
              {units.map((x) => <option key={x.id} value={x.id}>{L(x.en, x.bn)}</option>)}
            </Select>
          </Field>
        </div>
        <output className="block font-display text-4xl font-bold tabular-nums text-primary">
          <BnNumber value={tidyNumber(convertUnit(group, n, from, to))} />{" "}
          <span className="text-base font-medium text-muted-foreground">
            {(() => { const x = units.find((y) => y.id === to); return x ? L(x.en, x.bn) : ""; })()}
          </span>
        </output>
        <ul className="grid gap-x-6 border-t border-border pt-3 text-sm sm:grid-cols-2">
          {units.filter((x) => x.id !== from).map((x) => (
            <li key={x.id} className="flex justify-between gap-3 py-1.5">
              <span className="text-muted-foreground">{L(x.en, x.bn)}</span>
              <span className="font-medium tabular-nums"><BnNumber value={tidyNumber(convertUnit(group, n, from, x.id))} /></span>
            </li>
          ))}
        </ul>
        {group === "land" && (
          <p className="text-xs text-muted-foreground">
            {L(
              "Uses 1 katha = 720 sq ft, 1 bigha = 20 katha (33 decimals approx.). Local measures differ in some districts, so check your deed.",
              "এখানে ১ কাঠা = ৭২০ বর্গফুট, ১ বিঘা = ২০ কাঠা (প্রায় ৩৩ শতাংশ) ধরা হয়েছে। কিছু জেলায় মাপ আলাদা, তাই দলিল মিলিয়ে নিন।"
            )}
          </p>
        )}
      </Panel>
    </div>
  );
}

const GRADES = Object.keys(SCHOOL_GRADES) as SchoolGrade[];

export function GpaCalculatorTool() {
  const L = useL();
  const [mode, setMode] = useState<"school" | "uni">("school");
  const [subjects, setSubjects] = useState<Array<{ id: number; grade: SchoolGrade }>>(() =>
    Array.from({ length: 6 }, (_, id) => ({ id, grade: "A+" as SchoolGrade }))
  );
  const [optional, setOptional] = useState<SchoolGrade | "none">("none");
  const [courses, setCourses] = useState(() =>
    Array.from({ length: 4 }, (_, id) => ({ id, credit: "3", point: "4.00" }))
  );
  const [nextId, setNextId] = useState(100);
  const school = schoolGpa(subjects.map((s) => s.grade), optional === "none" ? null : optional);
  const rows = courses.map((c) => ({ credit: Math.max(0, num(c.credit)), point: Math.min(4, Math.max(0, num(c.point))) }));
  const removeLabel = L("Remove", "সরান");

  return (
    <div className="space-y-5">
      <Segmented
        value={mode}
        onChange={setMode}
        options={[
          { id: "school", label: L("SSC / HSC GPA", "SSC / HSC জিপিএ") },
          { id: "uni", label: L("University CGPA", "বিশ্ববিদ্যালয় সিজিপিএ") },
        ]}
      />
      <Panel>
        {mode === "school" ? (
          <>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {subjects.map((s, i) => (
                <div key={s.id} className="flex items-end gap-2">
                  <Field className="flex-1" label={<>{L("Subject", "বিষয়")} <BnNumber value={i + 1} /></>}>
                    <Select value={s.grade} onChange={(e) => setSubjects(subjects.map((x) => (x.id === s.id ? { ...x, grade: e.target.value as SchoolGrade } : x)))}>
                      {GRADES.map((g) => <option key={g} value={g}>{g} ({SCHOOL_GRADES[g].toFixed(2)})</option>)}
                    </Select>
                  </Field>
                  <Button type="button" variant="ghost" size="icon" aria-label={removeLabel} disabled={subjects.length === 1} onClick={() => setSubjects(subjects.filter((x) => x.id !== s.id))}>
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              ))}
              <Field label={L("Optional (4th) subject", "ঐচ্ছিক (৪র্থ) বিষয়")}>
                <Select value={optional} onChange={(e) => setOptional(e.target.value as SchoolGrade | "none")}>
                  <option value="none">{L("None", "নেই")}</option>
                  {GRADES.map((g) => <option key={g} value={g}>{g} ({SCHOOL_GRADES[g].toFixed(2)})</option>)}
                </Select>
              </Field>
            </div>
            <Button type="button" variant="outline" size="sm" className="gap-1.5" onClick={() => { setSubjects([...subjects, { id: nextId, grade: "A+" }]); setNextId(nextId + 1); }}>
              <Plus className="size-3.5" />{L("Add subject", "বিষয় যোগ করুন")}
            </Button>
            <Stat value={<BnNumber value={school.toFixed(2)} />} label={school === 0 ? L("Result (an F in a main subject means fail)", "ফলাফল (মূল বিষয়ে F মানে অকৃতকার্য)") : L("GPA out of 5.00", "জিপিএ (৫.০০ এর মধ্যে)")} />
          </>
        ) : (
          <>
            <div className="space-y-3">
              {courses.map((c, i) => (
                <div key={c.id} className="grid grid-cols-[1fr_1fr_auto] items-end gap-2">
                  <NumberField label={`${L("Course credit", "কোর্স ক্রেডিট")} ${i + 1}`} value={c.credit} onChange={(v) => setCourses(courses.map((x) => (x.id === c.id ? { ...x, credit: v } : x)))} />
                  <NumberField label={L("Grade point (0 to 4)", "গ্রেড পয়েন্ট (০ থেকে ৪)")} value={c.point} onChange={(v) => setCourses(courses.map((x) => (x.id === c.id ? { ...x, point: v } : x)))} />
                  <Button type="button" variant="ghost" size="icon" aria-label={removeLabel} disabled={courses.length === 1} onClick={() => setCourses(courses.filter((x) => x.id !== c.id))}>
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              ))}
            </div>
            <Button type="button" variant="outline" size="sm" className="gap-1.5" onClick={() => { setCourses([...courses, { id: nextId, credit: "3", point: "4.00" }]); setNextId(nextId + 1); }}>
              <Plus className="size-3.5" />{L("Add course", "কোর্স যোগ করুন")}
            </Button>
            <div className="grid grid-cols-2 gap-3">
              <Stat value={<BnNumber value={cgpa(rows).toFixed(2)} />} label={L("CGPA out of 4.00", "সিজিপিএ (৪.০০ এর মধ্যে)")} />
              <Stat value={<BnNumber value={tidyNumber(rows.reduce((s, r) => s + r.credit, 0))} />} label={L("Total credits", "মোট ক্রেডিট")} />
            </div>
          </>
        )}
      </Panel>
    </div>
  );
}

export function BmiCalculatorTool() {
  const L = useL();
  const [weight, setWeight] = useState("65");
  const [unit, setUnit] = useState<"ft" | "cm">("ft");
  const [feet, setFeet] = useState("5");
  const [inches, setInches] = useState("6");
  const [cm, setCm] = useState("168");
  const height = unit === "cm" ? num(cm) : (num(feet) * 12 + num(inches)) * 2.54;
  const value = bmi(num(weight), height);
  const bands = [
    { max: 18.5, en: "Underweight", bn: "কম ওজন", color: "bg-sky-500" },
    { max: 25, en: "Healthy", bn: "স্বাভাবিক", color: "bg-success" },
    { max: 30, en: "Overweight", bn: "বেশি ওজন", color: "bg-amber-500" },
    { max: Infinity, en: "Obese", bn: "স্থূলতা", color: "bg-rose-500" },
  ];
  const band = bands.find((b) => value < b.max) ?? bands[3];
  const m2 = (height / 100) ** 2;

  return (
    <Panel>
      <Segmented value={unit} onChange={setUnit} options={[{ id: "ft", label: L("Feet and inches", "ফুট ও ইঞ্চি") }, { id: "cm", label: L("Centimeters", "সেন্টিমিটার") }]} />
      <div className="grid gap-4 sm:grid-cols-3">
        <NumberField label={L("Weight (kg)", "ওজন (কেজি)")} value={weight} onChange={setWeight} />
        {unit === "ft" ? (
          <>
            <NumberField label={L("Height: feet", "উচ্চতা: ফুট")} value={feet} onChange={setFeet} />
            <NumberField label={L("Height: inches", "উচ্চতা: ইঞ্চি")} value={inches} onChange={setInches} />
          </>
        ) : (
          <NumberField label={L("Height (cm)", "উচ্চতা (সেমি)")} value={cm} onChange={setCm} />
        )}
      </div>
      {value > 0 && (
        <div className="space-y-4">
          <Stat value={<BnNumber value={value.toFixed(1)} />} label={L(band.en, band.bn)} />
          <div className="relative pt-3" aria-hidden="true">
            <div className="flex h-2.5 overflow-hidden rounded-full">
              {[8.5, 6.5, 5, 10].map((w, i) => <span key={i} className={bands[i].color} style={{ width: `${(w / 30) * 100}%` }} />)}
            </div>
            <span className="absolute top-0 h-8 w-1 -translate-x-1/2 rounded bg-foreground" style={{ left: `${Math.min(100, Math.max(0, ((value - 10) / 30) * 100))}%` }} />
          </div>
          <p className="text-sm">
            {L("Healthy weight for this height:", "এই উচ্চতায় স্বাভাবিক ওজন:")}{" "}
            <strong><BnNumber value={`${(18.5 * m2).toFixed(1)} - ${(24.9 * m2).toFixed(1)}`} /> {L("kg", "কেজি")}</strong>
          </p>
          <p className="text-xs text-muted-foreground">
            {L(
              "WHO ranges for adults. For South Asian adults, health risk can start from a BMI of 23. This is not medical advice.",
              "প্রাপ্তবয়স্কদের জন্য WHO-এর সীমা। দক্ষিণ এশীয়দের ক্ষেত্রে BMI ২৩ থেকেই ঝুঁকি শুরু হতে পারে। এটি চিকিৎসা পরামর্শ নয়।"
            )}
          </p>
        </div>
      )}
    </Panel>
  );
}

export function ZakatCalculatorTool() {
  const L = useL();
  const [v, setV] = useState({ cash: "", goldBhori: "", goldPrice: "", silverBhori: "", silverPrice: "", business: "", owed: "", debt: "" });
  const [basis, setBasis] = useState<"silver" | "gold">("silver");
  const f = (k: keyof typeof v, label: string) => <NumberField label={label} value={v[k]} onChange={(x) => setV({ ...v, [k]: x })} />;
  const gold = num(v.goldBhori) * num(v.goldPrice);
  const silver = num(v.silverBhori) * num(v.silverPrice);
  const net = num(v.cash) + gold + silver + num(v.business) + num(v.owed) - num(v.debt);
  const price = num(basis === "silver" ? v.silverPrice : v.goldPrice);
  const nisab = NISAB_BHORI[basis] * price;
  const due = nisab > 0 && net >= nisab ? net * 0.025 : 0;

  return (
    <Panel>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {f("goldPrice", L("Today's gold price per bhori (৳)", "আজকের সোনার দাম, প্রতি ভরি (৳)"))}
        {f("silverPrice", L("Today's silver price per bhori (৳)", "আজকের রুপার দাম, প্রতি ভরি (৳)"))}
        <Field label={L("Nisab based on", "নিসাবের ভিত্তি")}>
          <Select value={basis} onChange={(e) => setBasis(e.target.value as "silver" | "gold")}>
            <option value="silver">{L("Silver (52.5 bhori)", "রুপা (সাড়ে ৫২ ভরি)")}</option>
            <option value="gold">{L("Gold (7.5 bhori)", "সোনা (সাড়ে ৭ ভরি)")}</option>
          </Select>
        </Field>
        {f("cash", L("Cash and bank balance (৳)", "নগদ ও ব্যাংকে জমা (৳)"))}
        {f("goldBhori", L("Gold you own (bhori)", "আপনার সোনা (ভরি)"))}
        {f("silverBhori", L("Silver you own (bhori)", "আপনার রুপা (ভরি)"))}
        {f("business", L("Business stock (৳)", "ব্যবসার পণ্য (৳)"))}
        {f("owed", L("Money others owe you (৳)", "পাওনা টাকা (৳)"))}
        {f("debt", L("Debts due now (৳)", "পরিশোধযোগ্য ঋণ (৳)"))}
      </div>
      {price > 0 ? (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            <Stat value={<Taka value={Math.max(0, net)} />} label={L("Zakatable wealth", "যাকাতযোগ্য সম্পদ")} />
            <Stat value={<Taka value={nisab} />} label={L("Nisab", "নিসাব")} />
            <div className={cn("rounded-xl", due > 0 && "ring-2 ring-primary")}><Stat value={<Taka value={due} />} label={L("Zakat due (2.5%)", "যাকাত (২.৫%)")} /></div>
          </div>
          {due > 0 ? <InWords amount={Math.round(due)} /> : (
            <p className="text-sm text-muted-foreground">{L("Your wealth is below nisab, so no zakat is due.", "সম্পদ নিসাবের কম, তাই যাকাত দিতে হবে না।")}</p>
          )}
        </>
      ) : (
        <p className="rounded-lg bg-muted p-3 text-sm">
          {L("Enter today's metal price to see the result.", "ফলাফল দেখতে আজকের সোনা বা রুপার দাম লিখুন।")}
        </p>
      )}
      <p className="text-xs text-muted-foreground">
        {L(
          `1 bhori = ${GRAMS_PER_BHORI} g. Wealth must stay above nisab for one lunar year. Ask a scholar about special cases.`,
          "১ ভরি = ১১.৬৬৩৮ গ্রাম। সম্পদ এক চান্দ্র বছর নিসাবের উপরে থাকতে হবে। বিশেষ ক্ষেত্রে আলেমের পরামর্শ নিন।"
        )}
      </p>
    </Panel>
  );
}
