"use client";

import React, { createContext, useContext, useEffect, useMemo, useRef } from "react";

interface ToolHandoffContextValue {
  sendFiles: (files: File[]) => void;
  consumeFiles: () => File[] | null;
}

const ToolHandoffContext = createContext<ToolHandoffContextValue | null>(null);

/** In-memory handoff so one tool can pass its result to the next without a download. */
export function ToolHandoffProvider({ children }: { children: React.ReactNode }) {
  const pending = useRef<{ files: File[]; at: number } | null>(null);
  const value = useMemo<ToolHandoffContextValue>(
    () => ({
      sendFiles: (files) => {
        pending.current = { files, at: Date.now() };
      },
      consumeFiles: () => {
        const sent = pending.current;
        pending.current = null;
        // A tool that never picked its files up must not pass them to a later one.
        return sent && Date.now() - sent.at < 20_000 ? sent.files : null;
      },
    }),
    []
  );
  return <ToolHandoffContext.Provider value={value}>{children}</ToolHandoffContext.Provider>;
}

export function useToolHandoff() {
  const ctx = useContext(ToolHandoffContext);
  if (!ctx) throw new Error("useToolHandoff must be used within a ToolHandoffProvider");
  return ctx;
}

/**
 * Receives files sent by another tool or the home page. Every Dropzone calls this. Runs in an effect because pages stay
 * mounted between visits, so an initial-state read would only work once.
 */
export function useIncomingFiles(onFiles: (files: File[]) => void) {
  const { consumeFiles } = useToolHandoff();
  const callback = useRef(onFiles);
  useEffect(() => {
    callback.current = onFiles;
  });
  useEffect(() => {
    const files = consumeFiles();
    if (files) callback.current(files);
  }, [consumeFiles]);
}
