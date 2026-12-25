"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** Wraps MediaRecorder: timer, codec choice, and cleanup when the stream ends or the page is left. */
export function useRecorder(kind: "audio" | "video") {
  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [empty, setEmpty] = useState(false);
  const [blob, setBlob] = useState<Blob | null>(null);
  const recorder = useRef<MediaRecorder | null>(null);

  const stop = useCallback(() => {
    if (recorder.current && recorder.current.state !== "inactive") recorder.current.stop();
  }, []);

  const start = useCallback(
    async (getStream: () => Promise<MediaStream>) => {
      setBlob(null);
      setEmpty(false);
      setElapsed(0);
      const stream = await getStream();
      const types =
        kind === "audio"
          ? ["audio/webm;codecs=opus", "audio/mp4", "audio/ogg"]
          : ["video/webm;codecs=vp9,opus", "video/webm", "video/mp4"];
      const mimeType = types.find((t) => MediaRecorder.isTypeSupported(t));
      const rec = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      const chunks: Blob[] = [];
      rec.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        if (chunks.length === 0) setEmpty(true);
        else setBlob(new Blob(chunks, { type: (rec.mimeType || `${kind}/webm`).split(";")[0] }));
        setRecording(false);
      };
      // "Stop sharing" in the browser bar ends the tracks, not the recorder.
      stream.getTracks().forEach((t) => t.addEventListener("ended", stop));
      recorder.current = rec;
      rec.start(1000);
      setRecording(true);
    },
    [kind, stop]
  );

  useEffect(() => {
    if (!recording) return;
    const startedAt = Date.now();
    const timer = window.setInterval(
      () => setElapsed(Math.floor((Date.now() - startedAt) / 1000)),
      500
    );
    return () => window.clearInterval(timer);
  }, [recording]);

  // Never leave the microphone or screen capture running after leaving the page.
  useEffect(() => stop, [stop]);

  const extension = blob?.type.includes("mp4") ? (kind === "audio" ? "m4a" : "mp4") : blob?.type.includes("ogg") ? "ogg" : "webm";
  return { recording, elapsed, blob, empty, extension, start, stop };
}
