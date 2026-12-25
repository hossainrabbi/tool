"use client";

import React, { useRef, useState } from "react";
import { saveAs } from "@/lib/download";
import {
  CheckCircle2,
  Download,
  Trash2,
  Upload,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useConfirm } from "@/components/shared/Confirm";
import { Button } from "@/components/ui/button";
import { BnNumber } from "@/components/shared/BnNumber";
import { useI18n } from "@/lib/i18n/context";
import { usePreferences } from "@/lib/preferences";

const BACKUP_KEYS = [
  "utilbox-locale",
  "utilbox-favorites",
  "utilbox-recents",
  "utilbox-invoice-shop",
] as const;

export function PreferencesBackupDialog() {
  const { locale } = useI18n();
  const { favorites, recents } = usePreferences();
  const confirm = useConfirm();
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleExport = () => {
    const payload: Record<string, string | null> = {};
    for (const key of BACKUP_KEYS) {
      try {
        payload[key] = window.localStorage.getItem(key);
      } catch {
        payload[key] = null;
      }
    }
    const blob = new Blob(
      [JSON.stringify({ app: "UtilBox", version: 1, data: payload }, null, 2)],
      { type: "application/json;charset=utf-8" }
    );
    saveAs(blob, `utilbox-backup-${new Date().toISOString().slice(0, 10)}.json`);
    setMessage(
      locale === "bn"
        ? "ব্যাকআপ ফাইল ডাউনলোড হয়েছে!"
        : "Backup file exported successfully!"
    );
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    try {
      const parsed = JSON.parse(await file.text()) as {
        app?: string;
        data?: Record<string, string | null>;
      };
      if (parsed.app !== "UtilBox" || !parsed.data) {
        setMessage(
          locale === "bn"
            ? "সঠিক UtilBox ব্যাকআপ ফাইল নয়।"
            : "Invalid UtilBox backup JSON file."
        );
        return;
      }
      for (const key of BACKUP_KEYS) {
        const val = parsed.data[key];
        if (typeof val === "string") {
          window.localStorage.setItem(key, val);
        }
      }
      setMessage(
        locale === "bn"
          ? "পছন্দসমূহ রিস্টোর হয়েছে! পেজ রিফ্রেশ হচ্ছে..."
          : "Preferences restored! Reloading..."
      );
      setTimeout(() => window.location.reload(), 700);
    } catch {
      setMessage(
        locale === "bn" ? "ব্যাকআপ ফাইল পড়া যায়নি।" : "Could not read backup file."
      );
    }
  };

  const handleClearAll = () => {
    for (const key of BACKUP_KEYS) {
      try {
        window.localStorage.removeItem(key);
      } catch {
        // ignore
      }
    }
    setMessage(
      locale === "bn"
        ? "সব লোকাল ডেটা মুছে ফেলা হয়েছে।"
        : "All local preferences cleared."
    );
    setTimeout(() => window.location.reload(), 600);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setMessage(null);
      }}
    >
      <DialogTrigger asChild>
        <button type="button" className="cursor-pointer text-left hover:text-white hover:underline">
          {locale === "bn" ? "সেটিংস ব্যাকআপ" : "Back up my settings"}
        </button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {locale === "bn"
              ? "পছন্দসমূহ ব্যাকআপ ও রিস্টোর"
              : "Backup & Restore Preferences"}
          </DialogTitle>
          <DialogDescription>
            {locale === "bn"
              ? "পছন্দের টুল, সম্প্রতি ব্যবহৃত টুল, ভাষা ও দোকানের তথ্য একটি ফাইলে রাখুন বা ফিরিয়ে আনুন।"
              : "Save your favorites, recent tools, language and shop details to a file, or bring them back."}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 text-center">
            <div className="rounded-xl border border-border bg-muted/30 p-3">
              <div className="text-xl font-bold">
                <BnNumber value={favorites.length} />
              </div>
              <div className="text-xs text-muted-foreground">
                {locale === "bn" ? "পছন্দের টুল" : "Favorites"}
              </div>
            </div>
            <div className="rounded-xl border border-border bg-muted/30 p-3">
              <div className="text-xl font-bold">
                <BnNumber value={recents.length} />
              </div>
              <div className="text-xs text-muted-foreground">
                {locale === "bn" ? "সম্প্রতি ব্যবহৃত" : "Recents"}
              </div>
            </div>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            className="sr-only"
            onChange={handleImport}
          />

          <div className="grid gap-2 sm:grid-cols-2">
            <Button type="button" onClick={handleExport} className="gap-2">
              <Download className="size-4" />
              {locale === "bn" ? "এক্সপোর্ট JSON" : "Export JSON"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
              className="gap-2"
            >
              <Upload className="size-4" />
              {locale === "bn" ? "ইমপোর্ট JSON" : "Import JSON"}
            </Button>
          </div>

          {message && (
            <div className="flex items-center gap-2 rounded-lg border border-success/25 bg-success/10 px-3 py-2 text-xs text-success">
              <CheckCircle2 className="size-4 shrink-0" />
              <span>{message}</span>
            </div>
          )}

          <div className="border-t border-border/70 pt-3 flex items-center justify-between">
            <span className="text-xs text-muted-foreground">
              {locale === "bn" ? "লোকাল স্টোরেজ রিসেট" : "Reset local storage"}
            </span>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() =>
                locale === "bn"
                  ? confirm("সব সেটিংস মুছবেন?", handleClearAll, "পছন্দের টুল, সম্প্রতি ব্যবহৃত টুল, ভাষা ও দোকানের তথ্য মুছে যাবে।")
                  : confirm("Delete all settings?", handleClearAll, "Your favorites, recent tools, language and shop details will be deleted.")
              }
              className="gap-1.5 text-destructive hover:bg-destructive/10 hover:text-destructive"
            >
              <Trash2 className="size-3.5" />
              {locale === "bn" ? "সব মুছুন" : "Clear All"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
