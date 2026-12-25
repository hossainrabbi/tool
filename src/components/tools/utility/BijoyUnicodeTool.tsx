"use client";

import React, { useState } from "react";
import {
  ArrowLeftRight,
  Check,
  Copy,
  Sparkles,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { BnNumber } from "@/components/shared/BnNumber";
import { copyToClipboard } from "@/lib/clipboard";
import { useI18n } from "@/lib/i18n/context";
import { bijoyToUnicode, unicodeToBijoy } from "@/lib/bijoy-unicode";

function countStats(text: string) {
  const chars = Array.from(text).length;
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  return { chars, words };
}

const SAMPLE_UNICODE = "আমার সোনার বাংলা, আমি তোমায় ভালোবাসি।";

export function BijoyUnicodeTool() {
  const { locale } = useI18n();
  const [unicodeText, setUnicodeText] = useState("");
  const [bijoyText, setBijoyText] = useState("");
  const [copiedSide, setCopiedSide] = useState<"unicode" | "bijoy" | null>(null);

  const handleCopy = async (text: string, side: "unicode" | "bijoy") => {
    if (!text) return;
    await copyToClipboard(text);
    setCopiedSide(side);
    setTimeout(() => setCopiedSide(null), 1600);
  };

  const handleSample = () => {
    setUnicodeText(SAMPLE_UNICODE);
    setBijoyText(unicodeToBijoy(SAMPLE_UNICODE));
  };

  const handleClear = () => {
    setUnicodeText("");
    setBijoyText("");
  };

  const unicodeStats = countStats(unicodeText);
  const bijoyStats = countStats(bijoyText);

  return (
    <div className="space-y-5">
      {/* Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-3.5">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            size="sm"
            onClick={() => setBijoyText(unicodeToBijoy(unicodeText))}
            className="gap-1.5"
          >
            <ArrowLeftRight className="size-3.5" />
            {locale === "bn" ? "ইউনিকোড → বিজয়" : "Unicode → Bijoy"}
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => setUnicodeText(bijoyToUnicode(bijoyText))}
            className="gap-1.5"
          >
            <ArrowLeftRight className="size-3.5" />
            {locale === "bn" ? "বিজয় → ইউনিকোড" : "Bijoy → Unicode"}
          </Button>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={handleSample}
            className="gap-1.5"
          >
            <Sparkles className="size-3.5" />
            {locale === "bn" ? "স্যাম্পল টেক্সট" : "Sample"}
          </Button>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={handleClear}
            className="gap-1.5"
          >
            <Trash2 className="size-3.5" />
            {locale === "bn" ? "মুছুন" : "Clear"}
          </Button>
        </div>
      </div>

      {/* Side-by-Side Editors */}
      <div className="grid gap-5 lg:grid-cols-2">
        {/* Unicode Box */}
        <div className="rounded-2xl border border-border bg-card shadow-lift p-4 space-y-3">
          <div className="flex items-center justify-between">
            <label
              htmlFor="unicode-area"
              className="text-xs font-semibold text-foreground"
            >
              {locale === "bn"
                ? "ইউনিকোড (Avro / Standard)"
                : "Unicode (Avro / Standard)"}
            </label>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => handleCopy(unicodeText, "unicode")}
              disabled={!unicodeText}
              className="h-7 gap-1.5 px-2.5 text-xs"
            >
              {copiedSide === "unicode" ? (
                <Check className="size-3 text-success" />
              ) : (
                <Copy className="size-3" />
              )}
              {copiedSide === "unicode"
                ? locale === "bn"
                  ? "কপি হয়েছে"
                  : "Copied"
                : locale === "bn"
                ? "কপি"
                : "Copy"}
            </Button>
          </div>
          <textarea
            id="unicode-area"
            rows={10}
            value={unicodeText}
            onChange={(e) => setUnicodeText(e.target.value)}
            placeholder={
              locale === "bn"
                ? "এখানে ইউনিকোড বাংলা লেখা পেস্ট করুন..."
                : "Paste Unicode Bengali text here..."
            }
            className="w-full rounded-lg border border-input bg-background p-3 text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-ring/30 resize-y"
          />
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <span>
              {locale === "bn" ? "শব্দ:" : "Words:"}{" "}
              <BnNumber value={unicodeStats.words} />
            </span>
            <span>
              {locale === "bn" ? "অক্ষর:" : "Chars:"}{" "}
              <BnNumber value={unicodeStats.chars} />
            </span>
          </div>
        </div>

        {/* Bijoy Box */}
        <div className="rounded-2xl border border-border bg-card shadow-lift p-4 space-y-3">
          <div className="flex items-center justify-between">
            <label
              htmlFor="bijoy-area"
              className="text-xs font-semibold text-foreground"
            >
              {locale === "bn"
                ? "বিজয় (ANSI / SutonnyMJ)"
                : "Bijoy (ANSI / SutonnyMJ)"}
            </label>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => handleCopy(bijoyText, "bijoy")}
              disabled={!bijoyText}
              className="h-7 gap-1.5 px-2.5 text-xs"
            >
              {copiedSide === "bijoy" ? (
                <Check className="size-3 text-success" />
              ) : (
                <Copy className="size-3" />
              )}
              {copiedSide === "bijoy"
                ? locale === "bn"
                  ? "কপি হয়েছে"
                  : "Copied"
                : locale === "bn"
                ? "কপি"
                : "Copy"}
            </Button>
          </div>
          <textarea
            id="bijoy-area"
            rows={10}
            value={bijoyText}
            onChange={(e) => setBijoyText(e.target.value)}
            placeholder={
              locale === "bn"
                ? "এখানে বিজয় (SutonnyMJ) লেখা পেস্ট করুন..."
                : "Paste Bijoy (SutonnyMJ) ANSI text here..."
            }
            className="w-full rounded-lg border border-input bg-background p-3 text-sm font-mono leading-relaxed focus:outline-none focus:ring-2 focus:ring-ring/30 resize-y"
          />
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <span>
              {locale === "bn" ? "শব্দ:" : "Words:"}{" "}
              <BnNumber value={bijoyStats.words} />
            </span>
            <span>
              {locale === "bn" ? "অক্ষর:" : "Chars:"}{" "}
              <BnNumber value={bijoyStats.chars} />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
