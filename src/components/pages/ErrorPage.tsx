"use client";

import { useEffect } from "react";
import { useL } from "@/components/tools/ui";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  const L = useL();
  useEffect(() => console.error(error), [error]);
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="font-display text-3xl font-bold">{L("This page stopped working", "পেজটি কাজ করছে না")}</h1>
      <p className="mt-3 text-muted-foreground">{L("Try again. If it keeps happening, reload the page.", "আবার চেষ্টা করুন। বারবার হলে পেজ রিলোড দিন।")}</p>
      <Button type="button" className="mt-6" onClick={() => retry()}>{L("Try again", "আবার চেষ্টা করুন")}</Button>
    </div>
  );
}
