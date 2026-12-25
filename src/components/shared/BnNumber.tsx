"use client";

import React from "react";
import { useI18n } from "@/lib/i18n/context";
import { cn } from "@/lib/utils";

const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
const BN_DIGIT_REGEX = /([০-৯]+)/g;

/**
 * Converts Latin ASCII digits (0-9) to Bengali digits (০-৯).
 */
export function toBengaliDigits(value: string | number): string {
  return String(value).replace(/[0-9]/g, (d) => BN_DIGITS[Number(d)]);
}

/**
 * Formats a number according to locale (Bengali digits in `bn`, Latin digits in `en`).
 */
export function formatLocaleNumber(
  value: string | number,
  locale: "en" | "bn"
): string {
  return locale === "bn" ? toBengaliDigits(value) : String(value);
}

interface BnNumberProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Number or text containing digits to render. */
  value?: string | number;
  /** Optional children if preferred over `value`. */
  children?: React.ReactNode;
  /**
   * When true (default), automatically converts Latin digits (0-9) to Bengali
   * digits (০-৯) when the active language is `bn`.
   */
  localize?: boolean;
  /** Force Bengali digits even when active language is `en`. */
  forceBengali?: boolean;
}

/**
 * Renders Bengali numerals (০-৯) strictly in `Anek Bangla` (`--font-anek-bangla`).
 * Works both for numeric values and mixed strings containing Bengali digits.
 */
export function BnNumber({
  value,
  children,
  localize = true,
  forceBengali = false,
  className,
  ...props
}: BnNumberProps) {
  const { locale } = useI18n();
  const raw = value !== undefined ? String(value) : typeof children === "string" || typeof children === "number" ? String(children) : null;

  if (raw === null) {
    return (
      <span className={cn("font-bn-num", className)} {...props}>
        {children}
      </span>
    );
  }

  const shouldConvert = forceBengali || (localize && locale === "bn");
  const displayText = shouldConvert ? toBengaliDigits(raw) : raw;
  const parts = displayText.split(BN_DIGIT_REGEX);

  return (
    <span className={cn(className)} {...props}>
      {parts.map((part, idx) =>
        /^[০-৯]+$/.test(part) ? (
          <span key={idx} className="font-bn-num">
            {part}
          </span>
        ) : (
          <React.Fragment key={idx}>{part}</React.Fragment>
        )
      )}
    </span>
  );
}
