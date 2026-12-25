"use client";

import React, { useEffect, useRef } from "react";
import { useL } from "@/components/tools/ui";
import { ADSENSE_CLIENT, AD_SLOTS } from "@/lib/ads";
import { cn } from "@/lib/utils";

/**
 * A responsive AdSense unit. Renders nothing until the client id and this slot's
 * id are set. Keep it away from download buttons: accidental clicks break AdSense rules.
 */
export function AdSlot({ slot, className }: { slot: keyof typeof AD_SLOTS; className?: string }) {
  const L = useL();
  const ref = useRef<HTMLModElement | null>(null);
  const id = AD_SLOTS[slot];

  useEffect(() => {
    // Pages stay mounted between visits, so an ad that is already filled is left alone.
    if (!ref.current || ref.current.dataset.adsbygoogleStatus) return;
    const w = window as Window & { adsbygoogle?: unknown[] };
    try {
      (w.adsbygoogle = w.adsbygoogle ?? []).push({});
    } catch {
      // Blocked or not ready
    }
  }, []);

  if (!ADSENSE_CLIENT || !id) return null;
  return (
    <aside data-print-hide aria-label={L("Advertisement", "বিজ্ঞাপন")} className={cn("my-10", className)}>
      <p className="mb-1.5 text-center text-[11px] text-muted-foreground">{L("Advertisement", "বিজ্ঞাপন")}</p>
      {/* The reserved height keeps the page from jumping when the ad loads. */}
      <div className="min-h-[280px] sm:min-h-[120px]">
        <ins ref={ref} className="adsbygoogle block" data-ad-client={ADSENSE_CLIENT} data-ad-slot={id} data-ad-format="auto" data-full-width-responsive="true" />
      </div>
    </aside>
  );
}
