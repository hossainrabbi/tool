"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from "react";

const FAVORITES_KEY = "utilbox-favorites";
const RECENTS_KEY = "utilbox-recents";
const MAX_RECENTS = 8;

interface PreferencesContextValue {
  favorites: string[];
  recents: string[];
  isFavorite: (toolId: string) => boolean;
  toggleFavorite: (toolId: string) => void;
  recordRecent: (toolId: string) => void;
  clearRecents: () => void;
}

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

const EMPTY_ARRAY: string[] = [];
const listeners = new Set<() => void>();
const snapshotCache = new Map<string, { raw: string | null; parsed: string[] }>();

function notifyListeners() {
  for (const listener of listeners) {
    listener();
  }
}

function subscribeStorage(callback: () => void) {
  listeners.add(callback);
  const onStorage = (e: StorageEvent) => {
    if (e.key === FAVORITES_KEY || e.key === RECENTS_KEY) {
      if (e.key) snapshotCache.delete(e.key);
      callback();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", onStorage);
  };
}

function readStringArraySnapshot(key: string): string[] {
  try {
    const raw = window.localStorage.getItem(key);
    const cached = snapshotCache.get(key);
    if (cached && cached.raw === raw) {
      return cached.parsed;
    }
    const parsed: string[] = raw
      ? (() => {
          const data = JSON.parse(raw);
          return Array.isArray(data)
            ? data.filter((item): item is string => typeof item === "string")
            : EMPTY_ARRAY;
        })()
      : EMPTY_ARRAY;
    snapshotCache.set(key, { raw, parsed });
    return parsed;
  } catch {
    return EMPTY_ARRAY;
  }
}

function writeStringArray(key: string, values: string[]) {
  try {
    const raw = JSON.stringify(values);
    window.localStorage.setItem(key, raw);
    snapshotCache.set(key, { raw, parsed: values });
  } catch {
    // Ignore storage quota/access errors
  }
  notifyListeners();
}

export function PreferencesProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const favorites = useSyncExternalStore(
    subscribeStorage,
    () => readStringArraySnapshot(FAVORITES_KEY),
    () => EMPTY_ARRAY
  );
  const recents = useSyncExternalStore(
    subscribeStorage,
    () => readStringArraySnapshot(RECENTS_KEY),
    () => EMPTY_ARRAY
  );

  const isFavorite = useCallback(
    (toolId: string) => favorites.includes(toolId),
    [favorites]
  );

  const toggleFavorite = useCallback((toolId: string) => {
    const current = readStringArraySnapshot(FAVORITES_KEY);
    const next = current.includes(toolId)
      ? current.filter((id) => id !== toolId)
      : [toolId, ...current];
    writeStringArray(FAVORITES_KEY, next);
  }, []);

  const recordRecent = useCallback((toolId: string) => {
    const current = readStringArraySnapshot(RECENTS_KEY);
    const next = [toolId, ...current.filter((id) => id !== toolId)].slice(
      0,
      MAX_RECENTS
    );
    writeStringArray(RECENTS_KEY, next);
  }, []);

  const clearRecents = useCallback(() => {
    writeStringArray(RECENTS_KEY, []);
  }, []);

  const value = useMemo<PreferencesContextValue>(
    () => ({
      favorites,
      recents,
      isFavorite,
      toggleFavorite,
      recordRecent,
      clearRecents,
    }),
    [
      favorites,
      recents,
      isFavorite,
      toggleFavorite,
      recordRecent,
      clearRecents,
    ]
  );

  return (
    <PreferencesContext.Provider value={value}>
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences() {
  const ctx = useContext(PreferencesContext);
  if (!ctx) {
    throw new Error("usePreferences must be used within a PreferencesProvider");
  }
  return ctx;
}
