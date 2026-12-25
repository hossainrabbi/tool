"use client";

import { useCallback, useSyncExternalStore } from "react";
import type { FFmpeg } from "@ffmpeg/ffmpeg";

// The worker is an ES module, so it needs the ESM build of the core, and the
// core version has to match @ffmpeg/ffmpeg.
const CORE_VERSION = "0.13.0";
const CORE_CDNS = [
  `https://cdn.jsdelivr.net/npm/@ffmpeg/core@${CORE_VERSION}/dist/esm`,
  `https://unpkg.com/@ffmpeg/core@${CORE_VERSION}/dist/esm`,
];

interface EngineState {
  loaded: boolean;
  loading: boolean;
  running: boolean;
  progress: number;
  error: string | null;
}

const INITIAL: EngineState = {
  loaded: false,
  loading: false,
  running: false,
  progress: 0,
  error: null,
};

// One engine is shared by every media tool, so its state lives outside React.
let state = INITIAL;
let instance: FFmpeg | null = null;
let loadingPromise: Promise<FFmpeg> | null = null;
let lastLogs: string[] = [];
const listeners = new Set<() => void>();

function setState(patch: Partial<EngineState>) {
  state = { ...state, ...patch };
  for (const l of listeners) l();
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

function clampPct(value: number) {
  return Math.max(0, Math.min(100, Math.round(value)));
}

async function createEngine(): Promise<FFmpeg> {
  const [{ FFmpeg: FFmpegClass }, { toBlobURL }] = await Promise.all([
    import("@ffmpeg/ffmpeg"),
    import("@ffmpeg/util"),
  ]);
  let lastError: unknown;
  for (const base of CORE_CDNS) {
    const ffmpeg = new FFmpegClass();
    ffmpeg.on("log", ({ message }) => {
      lastLogs = [...lastLogs.slice(-20), message];
    });
    ffmpeg.on("progress", ({ progress }) => {
      if (Number.isFinite(progress)) setState({ progress: clampPct(progress * 100) });
    });
    try {
      await ffmpeg.load({
        coreURL: await toBlobURL(`${base}/ffmpeg-core.js`, "text/javascript"),
        wasmURL: await toBlobURL(`${base}/ffmpeg-core.wasm`, "application/wasm"),
      });
      return ffmpeg;
    } catch (err) {
      lastError = err;
      ffmpeg.terminate();
    }
  }
  throw lastError ?? new Error("Could not load the video engine.");
}

function load(): Promise<FFmpeg> {
  if (instance?.loaded) return Promise.resolve(instance);
  if (!loadingPromise) {
    setState({ loading: true, error: null });
    loadingPromise = createEngine()
      .then((ffmpeg) => {
        instance = ffmpeg;
        setState({ loaded: true, loading: false });
        return ffmpeg;
      })
      .catch((err: unknown) => {
        setState({ loading: false });
        throw new Error(
          `Could not download the video engine. Check your connection and try again. (${
            err instanceof Error ? err.message : String(err)
          })`
        );
      })
      .finally(() => {
        loadingPromise = null;
      });
  }
  return loadingPromise;
}

export interface FFmpegJob {
  file: File;
  /** Builds the arguments between input and output. */
  args: (input: string, output: string) => string[];
  outputExt: string;
  mime: string;
}

let jobId = 0;

async function runJob({ file, args, outputExt, mime }: FFmpegJob): Promise<Blob> {
  const ffmpeg = await load();
  const id = ++jobId;
  const ext = file.name.includes(".") ? file.name.split(".").pop()!.replace(/\W/g, "") : "bin";
  const input = `in${id}.${ext}`;
  const output = `out${id}.${outputExt}`;
  lastLogs = [];
  try {
    await ffmpeg.writeFile(input, new Uint8Array(await file.arrayBuffer()));
    const code = await ffmpeg.exec(args(input, output)).catch((err: unknown) => {
      // A crashed WebAssembly heap (usually out of memory) cannot be reused.
      ffmpeg.terminate();
      instance = null;
      setState({ loaded: false });
      throw new Error(
        `The video engine ran out of memory or crashed. Try a smaller file. (${String(err)})`
      );
    });
    if (code !== 0) {
      const all = lastLogs.join("\n");
      if (/matches no streams|does not contain any stream/i.test(all)) {
        throw new Error("This file has no matching audio or video track.");
      }
      const reason = lastLogs.filter((l) => /error|invalid|unknown|not supported/i.test(l)).pop();
      throw new Error(reason ?? "This file could not be processed.");
    }
    const data = await ffmpeg.readFile(output);
    const bytes = typeof data === "string" ? new TextEncoder().encode(data) : data;
    return new Blob([new Uint8Array(bytes)], { type: mime });
  } finally {
    await ffmpeg.deleteFile(input).catch(() => {});
    await ffmpeg.deleteFile(output).catch(() => {});
  }
}

/**
 * Shared FFmpeg WebAssembly engine (about 31 MB, downloaded on first use).
 * `run` resolves to null on failure; the reason is in `error`.
 */
export function useFFmpeg() {
  const snapshot = useSyncExternalStore(
    subscribe,
    () => state,
    () => INITIAL
  );

  const run = useCallback(async <T,>(
    work: (exec: (job: FFmpegJob) => Promise<Blob>) => Promise<T>
  ): Promise<T | null> => {
    if (state.running) return null;
    setState({ running: true, progress: 0, error: null });
    try {
      const result = await work((job) => {
        setState({ progress: 0 });
        return runJob(job);
      });
      setState({ progress: 100 });
      return result;
    } catch (err) {
      setState({
        error: err instanceof Error ? err.message : String(err),
      });
      return null;
    } finally {
      setState({ running: false });
    }
  }, []);

  const clearError = useCallback(() => {
    if (state.error) setState({ error: null });
  }, []);

  return { ...snapshot, busy: snapshot.loading || snapshot.running, run, clearError };
}

/** Formats seconds as MM:SS (or H:MM:SS). */
export function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "00:00";
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  const mmss = `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  return h > 0 ? `${h}:${mmss}` : mmss;
}
