"use client";

import React, { useContext, useLayoutEffect, useReducer, useRef, useState } from "react";
import { FieldLabel } from "@/components/tools/form";
import { Input } from "@/components/ui/input";
import { cleanNumber, toBanglaDigits } from "@/lib/digits";
import { useI18n } from "@/lib/i18n/context";

type Base = Omit<React.ComponentProps<"input">, "value" | "onChange" | "type" | "min" | "max" | "step">;

/**
 * Text field for digits. It shows ০-৯ while the site is in Bangla and accepts either kind.
 * `value` and `onChange` always use 0-9, so tools never see Bangla digits.
 */
export function DigitInput({ value, onChange, clean, ...props }: Base & { value: string; onChange: (value: string) => void; clean: (typed: string) => string }) {
  const { locale } = useI18n();
  const field = useRef<HTMLInputElement | null>(null);
  const caret = useRef<number | null>(null);
  const [, redraw] = useReducer((n: number) => n + 1, 0);
  const show = (s: string) => (locale === "bn" ? toBanglaDigits(s) : s);

  // React moves the caret to the end when the shown text differs from what was typed.
  useLayoutEffect(() => {
    if (caret.current === null) return;
    field.current?.setSelectionRange(caret.current, caret.current);
    caret.current = null;
  });

  return (
    <Input
      autoComplete="off"
      {...props}
      ref={field}
      value={show(value)}
      placeholder={props.placeholder && show(props.placeholder)}
      onChange={(e) => {
        const typed = e.target.value;
        caret.current = clean(typed.slice(0, e.target.selectionStart ?? typed.length)).length;
        onChange(clean(typed));
        redraw();
      }}
    />
  );
}

type NumberProps = Base & { value: string | number; onChange: (value: string) => void; min?: number; max?: number; step?: number | "any" };

/** Replaces <input type="number">, which cannot show Bangla digits. Arrow keys step the value. */
export function NumberInput({ value, onChange, min, max, step = 1, onBlur, onKeyDown, ...props }: NumberProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const labelId = useContext(FieldLabel);
  const decimal = step === "any" || !Number.isInteger(step);
  const negative = min === undefined || min < 0;
  // Keeps "1." and an emptied field while typing, when the owner stores a number.
  const same = draft !== null && (Number(draft) || 0) === (Number(value) || 0);
  const change = (next: string) => {
    setDraft(next);
    onChange(next);
  };
  return (
    <DigitInput
      inputMode={decimal ? "decimal" : "numeric"}
      aria-labelledby={props["aria-label"] ? undefined : labelId}
      {...props}
      value={same ? draft : String(value)}
      clean={(s) => cleanNumber(s, { decimal, negative })}
      onChange={change}
      onBlur={(e) => {
        setDraft(null);
        onBlur?.(e);
      }}
      onKeyDown={(e) => {
        onKeyDown?.(e);
        if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
        e.preventDefault();
        const by = (step === "any" ? 1 : step) * (e.key === "ArrowUp" ? 1 : -1);
        const next = Math.min(max ?? Infinity, Math.max(min ?? -Infinity, (Number(value) || 0) + by));
        change(String(Number(next.toFixed(6))));
      }}
    />
  );
}
