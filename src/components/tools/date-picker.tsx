"use client";

import React, { useContext, useState } from "react";
import { CalendarDays } from "lucide-react";
import type { DropdownProps } from "react-day-picker";
import { toBengaliDigits } from "@/components/shared/BnNumber";
import { FieldLabel } from "@/components/tools/form";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select as SelectRoot, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DigitInput } from "@/components/tools/digit-input";
import { dayToIso, isoToLocalDate, parseTypedDay, parseTypedTime, todayIso } from "@/lib/dates";
import { toLatinDigits } from "@/lib/digits";
import { useI18n } from "@/lib/i18n/context";
import { cn } from "@/lib/utils";

const EN_MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const BN_MONTHS = ["জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর"];
const EN_DAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const BN_DAYS = ["রবি", "সোম", "মঙ্গল", "বুধ", "বৃহঃ", "শুক্র", "শনি"];

/** Month and year lists inside the calendar. */
function CalendarDropdown({ value, onChange, options, "aria-label": label }: DropdownProps) {
  return (
    <SelectRoot
      value={value === undefined ? undefined : String(value)}
      onValueChange={(v) => onChange?.({ target: { value: v } } as React.ChangeEvent<HTMLSelectElement>)}
    >
      <SelectTrigger size="sm" aria-label={label} className="gap-1 rounded-lg px-2.5 text-sm! font-semibold"><SelectValue /></SelectTrigger>
      <SelectContent position="popper" className="max-h-64 min-w-28">
        {options?.map((o) => <SelectItem key={o.value} value={String(o.value)} disabled={o.disabled}>{o.label}</SelectItem>)}
      </SelectContent>
    </SelectRoot>
  );
}

/** Type a date as day/month/year or pick it from the calendar. `value` is YYYY-MM-DD. */
export function DatePicker({ value, onChange, min = "1900-01-01", max = "2100-12-31", className, "aria-label": ariaLabel }: { value: string; onChange: (iso: string) => void; min?: string; max?: string; className?: string; "aria-label"?: string }) {
  const { locale } = useI18n();
  const labelId = useContext(FieldLabel);
  const bn = locale === "bn";
  const digits = (s: string | number) => (bn ? toBengaliDigits(String(s)) : String(s));
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<string | null>(null);
  const selected = isoToLocalDate(value);
  const [from, to] = [isoToLocalDate(min)!, isoToLocalDate(max) ?? isoToLocalDate("2100-12-31")!];
  const [month, setMonth] = useState<Date | undefined>(undefined);
  const shown = value.split("-").reverse().join("/");
  const inRange = (iso: string) => iso >= min && (!max || iso <= max);
  const typed = draft === null ? null : parseTypedDay(draft);
  const bad = draft !== null && draft.trim().length >= 8 && !(typed && inRange(typed));
  const pick = (d: Date) => {
    setDraft(null);
    onChange(dayToIso(d));
    setOpen(false);
  };
  const today = todayIso();
  return (
    <Popover open={open} onOpenChange={(o) => { setOpen(o); if (o) setMonth(selected ?? undefined); }}>
      <span className={cn("relative block", className)}>
        <DigitInput
          value={draft ?? shown}
          clean={(s) => toLatinDigits(s).replace(/[^0-9/.\- ]/g, "").slice(0, 10)}
          inputMode="numeric"
          autoComplete="off"
          placeholder={bn ? "দিন/মাস/বছর" : "DD/MM/YYYY"}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabel ? undefined : labelId}
          aria-invalid={bad || undefined}
          onChange={(s) => {
            setDraft(s);
            const iso = parseTypedDay(s);
            if (iso && inRange(iso)) onChange(iso);
          }}
          onBlur={() => setDraft(null)}
          className="pr-12 tabular-nums"
        />
        <PopoverTrigger asChild>
          <button type="button" aria-label={bn ? "ক্যালেন্ডার খুলুন" : "Open calendar"} className="absolute inset-y-1 right-1 grid w-10 cursor-pointer place-items-center rounded-lg text-cat outline-none transition-colors hover:bg-cat/10 focus-visible:ring-2 focus-visible:ring-ring data-[state=open]:bg-cat/15">
            <CalendarDays className="size-5" />
          </button>
        </PopoverTrigger>
      </span>
      <PopoverContent align="end" className="w-auto p-3.5">
        <Calendar
          mode="single"
          required
          selected={selected ?? undefined}
          onSelect={pick}
          month={month}
          onMonthChange={setMonth}
          startMonth={from}
          endMonth={to}
          disabled={{ before: from, after: to }}
          captionLayout="dropdown"
          components={{ Dropdown: CalendarDropdown }}
          labels={{
            labelMonthDropdown: () => (bn ? "মাস" : "Month"),
            labelYearDropdown: () => (bn ? "বছর" : "Year"),
            labelPrevious: () => (bn ? "আগের মাস" : "Previous month"),
            labelNext: () => (bn ? "পরের মাস" : "Next month"),
          }}
          formatters={{
            formatMonthDropdown: (d) => (bn ? BN_MONTHS : EN_MONTHS)[d.getMonth()],
            formatYearDropdown: (d) => digits(d.getFullYear()),
            formatWeekdayName: (d) => (bn ? BN_DAYS : EN_DAYS)[d.getDay()],
            formatDay: (d) => digits(d.getDate()),
          }}
        />
        {inRange(today) && (
          <Button type="button" variant="ghost" size="sm" className="mt-2 w-full text-cat" onClick={() => pick(isoToLocalDate(today)!)}>{bn ? "আজকের তারিখ" : "Today"}</Button>
        )}
      </PopoverContent>
    </Popover>
  );
}

/** `value` is YYYY-MM-DDTHH:MM:SS in the visitor's timezone. */
export function DateTimePicker({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const { locale } = useI18n();
  const [day, time = "00:00:00"] = value.split("T");
  const [draft, setDraft] = useState<string | null>(null);
  const shown = draft ?? time;
  return (
    <span className="grid grid-cols-[1.3fr_1fr] gap-2">
      <DatePicker value={day} onChange={(d) => onChange(`${d}T${time}`)} />
      <DigitInput
        value={shown}
        inputMode="numeric"
        placeholder="00:00:00"
        clean={(s) => toLatinDigits(s).replace(/[^0-9:]/g, "").slice(0, 8)}
        aria-invalid={parseTypedTime(shown) === null || undefined}
        aria-label={locale === "bn" ? "সময়" : "Time"}
        onChange={(s) => {
          setDraft(s);
          const next = parseTypedTime(s);
          if (next) onChange(`${day || todayIso()}T${next}`);
        }}
        onBlur={() => setDraft(null)}
        className="tabular-nums"
      />
    </span>
  );
}
