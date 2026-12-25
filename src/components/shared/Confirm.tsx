"use client";

import React, { createContext, useCallback, useContext, useRef, useState } from "react";
import { useL } from "@/components/tools/ui";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

/** Asks `title`, and calls `onYes` only when the person agrees. */
type Ask = (title: string, onYes: () => void, detail?: string) => void;

const ConfirmContext = createContext<Ask | null>(null);

/** Everything that deletes, removes or clears something goes through this. */
export function useConfirm(): Ask {
  const ask = useContext(ConfirmContext);
  if (!ask) throw new Error("useConfirm must be used within a ConfirmProvider");
  return ask;
}

export function ConfirmProvider({ children }: { children: React.ReactNode }) {
  const L = useL();
  const [open, setOpen] = useState(false);
  // Stays set while the box fades out, so its text does not vanish first.
  const [question, setQuestion] = useState<{ title: string; detail?: string; onYes: () => void } | null>(null);
  const cancel = useRef<HTMLButtonElement | null>(null);
  const ask = useCallback<Ask>((title, onYes, detail) => {
    setQuestion({ title, detail, onYes });
    setOpen(true);
  }, []);

  return (
    <ConfirmContext.Provider value={ask}>
      {children}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          role="alertdialog"
          showCloseButton={false}
          className="sm:max-w-md"
          // Enter or Space right after opening must not delete anything.
          onOpenAutoFocus={(e) => { e.preventDefault(); cancel.current?.focus(); }}
        >
          <DialogHeader>
            <DialogTitle className="break-words text-lg leading-snug">{question?.title}</DialogTitle>
            <DialogDescription>{question?.detail ?? L("This cannot be undone.", "মুছলে আর ফেরত আনা যাবে না।")}</DialogDescription>
          </DialogHeader>
          <div className="mt-2 grid grid-cols-2 gap-3 sm:flex sm:justify-end">
            <Button ref={cancel} type="button" variant="outline" onClick={() => setOpen(false)}>{L("Cancel", "বাতিল")}</Button>
            <Button type="button" variant="destructive" data-confirm-yes onClick={() => { setOpen(false); question?.onYes(); }}>{L("Yes, delete", "হ্যাঁ, মুছুন")}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </ConfirmContext.Provider>
  );
}
