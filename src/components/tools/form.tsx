"use client";

import React, { createContext, useContext, useId, useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select as SelectRoot, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { hsvToRgb, parseColor, rgbToHsv, toHex } from "@/lib/color";
import { localizeLabel } from "@/lib/digits";
import { useI18n } from "@/lib/i18n/context";
import { cn } from "@/lib/utils";

/** Id of the text above a control, for controls a <label> cannot name by itself. */
export const FieldLabel = createContext<string | undefined>(undefined);

export function Field({ label, children, className }: { label: React.ReactNode; children: React.ReactNode; className?: string }) {
  const id = useId();
  const localize = useLocalize();
  return (
    <label className={cn("block min-w-0 space-y-1.5", className)}>
      <span id={id} className="block text-xs font-semibold text-foreground/80">{localize(label)}</span>
      <FieldLabel.Provider value={id}>{children}</FieldLabel.Provider>
    </label>
  );
}

type Value = string | number;

/** Shows the numbers in a text label as Bangla digits while the site is in Bangla. */
function useLocalize() {
  const { locale } = useI18n();
  return (label: React.ReactNode) => (locale === "bn" && typeof label === "string" ? localizeLabel(label) : label);
}

export function Select<T extends Value>({
  value,
  onChange,
  options,
  placeholder,
  size,
  disabled,
  className,
  "aria-label": ariaLabel,
}: {
  value: T;
  onChange: (value: T) => void;
  options: ReadonlyArray<{ value: T; label: React.ReactNode }>;
  placeholder?: string;
  size?: "sm" | "default";
  disabled?: boolean;
  className?: string;
  "aria-label"?: string;
}) {
  const labelId = useContext(FieldLabel);
  const localize = useLocalize();
  return (
    <SelectRoot
      value={String(value)}
      // Radix also fires with "" when the list changes under the current value.
      onValueChange={(v) => { const hit = options.find((o) => String(o.value) === v); if (hit) onChange(hit.value); }}
      disabled={disabled}
    >
      <SelectTrigger size={size} aria-label={ariaLabel} aria-labelledby={ariaLabel ? undefined : labelId} className={cn("w-full", className)}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent position="popper" className="max-h-80">
        {options.map((o) => <SelectItem key={o.value} value={String(o.value)}>{localize(o.label)}</SelectItem>)}
      </SelectContent>
    </SelectRoot>
  );
}

export function Range({
  value,
  onChange,
  min,
  max,
  step = 1,
  className,
  "aria-label": ariaLabel,
}: {
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  step?: number;
  className?: string;
  "aria-label"?: string;
}) {
  const labelId = useContext(FieldLabel);
  return (
    <Slider
      value={[value]}
      onValueChange={([v]) => onChange(v)}
      min={min}
      max={max}
      step={step}
      className={className}
      thumbProps={{ "aria-label": ariaLabel, "aria-labelledby": ariaLabel ? undefined : labelId }}
    />
  );
}

export function Check({ checked, onChange, children, className }: { checked: boolean; onChange: (checked: boolean) => void; children: React.ReactNode; className?: string }) {
  return (
    <label className={cn("flex w-fit cursor-pointer items-center gap-2.5 text-sm text-foreground/80", className)}>
      <Checkbox checked={checked} onCheckedChange={(c) => onChange(c === true)} />
      <span>{children}</span>
    </label>
  );
}

const SWATCHES = ["#0c0f1d", "#ffffff", "#2638ff", "#0b7a5c", "#cf1d3b", "#ffc53a", "#d1480e", "#6d32e0"];

/** A square button that opens a color picker. `value` is #rrggbb. */
export function ColorPicker({ value, onChange, className, wide, "aria-label": ariaLabel }: { value: string; onChange: (hex: string) => void; className?: string; wide?: boolean; "aria-label"?: string }) {
  const { locale } = useI18n();
  const labelId = useContext(FieldLabel);
  const valueId = useId();
  const rgb = parseColor(value) ?? [0, 0, 0];
  const own = rgbToHsv(...rgb);
  // Black, white and greys have no hue of their own, so the last picked one is kept.
  const [kept, setKept] = useState({ h: own[0], s: own[1] });
  const [h, s, v] = [own[1] === 0 || own[2] === 0 ? kept.h : own[0], own[2] === 0 ? kept.s : own[1], own[2]];
  const [draft, setDraft] = useState<string | null>(null);
  const set = (nh: number, ns: number, nv: number) => {
    setKept({ h: nh, s: ns });
    onChange(toHex(...hsvToRgb(nh, ns, nv)));
  };
  const pick = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    const y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
    set(h, x * 100, (1 - y) * 100);
  };
  const L = (en: string, bn: string) => (locale === "bn" ? bn : en);
  return (
    <Popover onOpenChange={() => setDraft(null)}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={ariaLabel ? `${ariaLabel}: ${value}` : undefined}
          aria-labelledby={ariaLabel ? undefined : `${labelId ?? ""} ${valueId}`}
          className={cn("flex h-11 cursor-pointer items-center gap-2.5 rounded-xl border border-input bg-card p-1.5 text-sm outline-none transition-[border-color,box-shadow] hover:border-ring/50 focus-visible:border-ring focus-visible:ring-4 focus-visible:ring-ring/15 data-[state=open]:border-ring data-[state=open]:ring-4 data-[state=open]:ring-ring/15", wide ? "w-full" : "w-11", className)}
        >
          <span className={cn("h-full rounded-lg border border-foreground/15", wide ? "w-10" : "w-full")} style={{ backgroundColor: value }} />
          <span id={valueId} className={wide ? "font-mono uppercase" : "sr-only"}>{value}</span>
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-64 space-y-3">
        <div
          role="slider"
          tabIndex={0}
          aria-label={L("Color strength and brightness", "রঙের গাঢ়তা ও উজ্জ্বলতা")}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(v)}
          aria-valuetext={value}
          onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); pick(e); }}
          onPointerMove={(e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) pick(e); }}
          onKeyDown={(e) => {
            const step = { ArrowLeft: [-4, 0], ArrowRight: [4, 0], ArrowUp: [0, 4], ArrowDown: [0, -4] }[e.key];
            if (!step) return;
            e.preventDefault();
            const clamp = (n: number) => Math.min(100, Math.max(0, n));
            set(h, clamp(s + step[0]), clamp(v + step[1]));
          }}
          className="relative h-36 cursor-crosshair touch-none rounded-xl outline-none focus-visible:ring-4 focus-visible:ring-ring/30"
          style={{ background: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, hsl(${h} 100% 50%))` }}
        >
          <span className="pointer-events-none absolute size-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white shadow-md" style={{ left: `${s}%`, top: `${100 - v}%`, backgroundColor: value }} />
        </div>
        <Slider
          value={[h]}
          max={359}
          onValueChange={([nh]) => set(nh, s || 100, v || 100)}
          thumbProps={{ "aria-label": L("Hue", "রঙ") }}
          className="h-6 [&_[data-slot=slider-range]]:bg-transparent [&_[data-slot=slider-thumb]]:border-white [&_[data-slot=slider-thumb]]:bg-transparent [&_[data-slot=slider-track]]:h-3! [&_[data-slot=slider-track]]:bg-[linear-gradient(to_right,red,#ff0,lime,cyan,blue,magenta,red)]"
        />
        <Input
          value={draft ?? value}
          spellCheck={false}
          aria-label="HEX"
          onChange={(e) => {
            setDraft(e.target.value);
            const c = parseColor(e.target.value);
            if (c) onChange(toHex(...c));
          }}
          onBlur={() => setDraft(null)}
          className="h-10 font-mono"
        />
        <div className="grid grid-cols-8 gap-1.5">
          {SWATCHES.map((c) => <button key={c} type="button" aria-label={c} onClick={() => { setDraft(null); onChange(c); }} className={cn("aspect-square cursor-pointer rounded-md border border-foreground/15 outline-none focus-visible:ring-2 focus-visible:ring-ring", value.toLowerCase() === c && "ring-2 ring-primary ring-offset-2 ring-offset-popover")} style={{ backgroundColor: c }} />)}
        </div>
      </PopoverContent>
    </Popover>
  );
}
