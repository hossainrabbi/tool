"use client";

import React, { useEffect, useRef, useState } from "react";
import type { PDFDocumentProxy } from "pdfjs-dist";
import { X } from "lucide-react";
import { useL } from "@/components/tools/ui";
import { blobUrl } from "@/lib/blob-url";
import { TEXT_LINE_HEIGHT } from "@/lib/pdf";
import { cn } from "@/lib/utils";
import { viewSize, type EditorTool, type PdfAnnotation, type PdfPageItem, type Point2D } from "./types";

interface PageStageProps {
  doc: PDFDocumentProxy;
  page: PdfPageItem;
  annotations: PdfAnnotation[];
  tool: EditorTool;
  zoom: number;
  highlightColor: string;
  inkColor: string;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  /** Adds an annotation; position is relative to the page as shown now */
  onAdd: (a: { kind: "text" } & Point2D | { kind: "highlight"; width: number; height: number } & Point2D | { kind: "draw"; points: Point2D[] } & Point2D) => void;
  onChange: (a: PdfAnnotation) => void;
  onDelete: (id: string) => void;
}

/** Turns a movement on screen into a movement inside a layer rotated clockwise by `deg`. */
function unrotate(dx: number, dy: number, deg: number): [number, number] {
  const turn = ((deg % 360) + 360) % 360;
  if (turn === 90) return [dy, -dx];
  if (turn === 180) return [-dx, -dy];
  if (turn === 270) return [-dy, dx];
  return [dx, dy];
}

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export function PageStage(props: PageStageProps) {
  const { doc, page, annotations, tool, zoom, highlightColor, inkColor, selectedId, onSelect, onAdd, onChange, onDelete } = props;
  const L = useL();
  const frameRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [frameWidth, setFrameWidth] = useState(0);
  const [draft, setDraft] = useState<Point2D[] | null>(null);
  const [drag, setDrag] = useState<{ start: PdfAnnotation; now: PdfAnnotation; x: number; y: number; resize: boolean } | null>(null);

  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setFrameWidth(entry.contentRect.width));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const view = viewSize(page, page.rotation);
  /** Screen pixels per PDF point */
  const scale = Math.min(1.35, (frameWidth || 600) / view.w) * zoom;
  const [w, h] = [view.w * scale, view.h * scale];

  useEffect(() => {
    if (!frameWidth) return;
    let cancelled = false;
    let task: { cancel: () => void } | null = null;
    doc.getPage(page.sourceIndex + 1).then(async (p) => {
      const target = canvasRef.current;
      if (cancelled || !target) return;
      const density = Math.min(window.devicePixelRatio || 1, 2);
      const viewport = p.getViewport({ scale: scale * density, rotation: (p.rotate + page.rotation) % 360 });
      // Drawn off screen first, so switching pages does not flash.
      const buffer = document.createElement("canvas");
      buffer.width = Math.round(viewport.width);
      buffer.height = Math.round(viewport.height);
      const render = p.render({ canvas: buffer, viewport });
      task = render;
      try {
        await render.promise;
      } catch {
        return; // cancelled by a newer render
      }
      if (cancelled) return;
      target.width = buffer.width;
      target.height = buffer.height;
      target.getContext("2d")?.drawImage(buffer, 0, 0);
    });
    return () => {
      cancelled = true;
      task?.cancel();
    };
  }, [doc, page.sourceIndex, page.rotation, scale, frameWidth]);

  const pointAt = (e: React.PointerEvent): Point2D => {
    const r = stageRef.current!.getBoundingClientRect();
    return { x: clamp((e.clientX - r.left) / r.width, 0, 1), y: clamp((e.clientY - r.top) / r.height, 0, 1) };
  };

  const startDrag = (e: React.PointerEvent, a: PdfAnnotation, resize: boolean) => {
    if (tool !== "select") return;
    e.stopPropagation();
    e.preventDefault();
    stageRef.current?.setPointerCapture(e.pointerId);
    onSelect(a.id);
    setDrag({ start: a, now: a, x: e.clientX, y: e.clientY, resize });
  };

  const down = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    if (tool === "select") return onSelect(null);
    const p = pointAt(e);
    if (tool === "text") return onAdd({ kind: "text", ...p });
    stageRef.current?.setPointerCapture(e.pointerId);
    setDraft([p]);
  };

  const move = (e: React.PointerEvent) => {
    if (drag) {
      const { start } = drag;
      const size = viewSize(page, start.angle);
      const [px, py] = unrotate(e.clientX - drag.x, e.clientY - drag.y, page.rotation - start.angle);
      const [dx, dy] = [px / (size.w * scale), py / (size.h * scale)];
      let now: PdfAnnotation;
      if (!drag.resize) now = { ...start, x: clamp(start.x + dx, -0.2, 0.98), y: clamp(start.y + dy, -0.2, 0.98) };
      else if (start.kind === "stamp") {
        const width = clamp(start.width + dx, 0.03, 1.2);
        now = { ...start, width, height: (start.height * width) / start.width };
      } else if (start.kind === "highlight") now = { ...start, width: clamp(start.width + dx, 0.01, 1), height: clamp(start.height + dy, 0.005, 1) };
      else if (start.kind === "text") now = { ...start, fontSize: clamp(Math.round(start.fontSize + py / scale), 6, 120) };
      else now = start;
      setDrag({ ...drag, now });
      return;
    }
    if (!draft) return;
    const p = pointAt(e);
    setDraft(tool === "highlight" ? [draft[0], p] : [...draft, p]);
  };

  const up = () => {
    if (drag) {
      if (drag.now !== drag.start) onChange(drag.now);
      setDrag(null);
    }
    if (draft && draft.length > 1) {
      const x = Math.min(...draft.map((p) => p.x));
      const y = Math.min(...draft.map((p) => p.y));
      if (tool === "highlight") {
        const width = Math.max(...draft.map((p) => p.x)) - x;
        const height = Math.max(...draft.map((p) => p.y)) - y;
        if (width > 0.005 && height > 0.003) onAdd({ kind: "highlight", x, y, width, height });
      } else {
        onAdd({ kind: "draw", x, y, points: draft.map((p) => ({ x: p.x - x, y: p.y - y })) });
      }
    }
    setDraft(null);
  };

  const path = (points: Point2D[], x: number, y: number, sw: number, sh: number) =>
    points.map((p, i) => `${i ? "L" : "M"}${(x + p.x) * sw} ${(y + p.y) * sh}`).join(" ");

  const shown = annotations.map((a) => (drag && a.id === drag.start.id ? drag.now : a));

  return (
    <div ref={frameRef} className="w-full overflow-auto">
      <div
        ref={stageRef}
        data-pdf-stage
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={() => { setDrag(null); setDraft(null); }}
        style={{ width: w, height: h }}
        className={cn(
          "relative mx-auto select-none overflow-hidden bg-white shadow-lg",
          tool === "text" && "cursor-text",
          (tool === "highlight" || tool === "draw") && "cursor-crosshair touch-none"
        )}
      >
        <canvas ref={canvasRef} className="absolute inset-0 size-full" />
        {shown.map((a) => {
          const size = viewSize(page, a.angle);
          const [lw, lh] = [size.w * scale, size.h * scale];
          const active = a.id === selectedId && tool === "select";
          const grab = tool === "select" ? "cursor-move pointer-events-auto touch-none" : "";
          const start = (e: React.PointerEvent) => startDrag(e, a, false);
          return (
            <div
              key={a.id}
              className="pointer-events-none absolute"
              style={{ width: lw, height: lh, left: (w - lw) / 2, top: (h - lh) / 2, transform: `rotate(${page.rotation - a.angle}deg)` }}
            >
              {a.kind === "draw" ? (
                <svg className="absolute inset-0 size-full overflow-visible" fill="none" strokeLinecap="round" strokeLinejoin="round">
                  <path d={path(a.points, a.x, a.y, lw, lh)} stroke={a.color} strokeWidth={a.strokeWidth * scale} />
                  <path d={path(a.points, a.x, a.y, lw, lh)} stroke={active ? "rgb(37 99 235 / .25)" : "transparent"} strokeWidth={14} className={cn(grab)} style={{ pointerEvents: tool === "select" ? "stroke" : "none" }} onPointerDown={start} />
                </svg>
              ) : (
                <div
                  onPointerDown={start}
                  className={cn("absolute", grab, active && "outline-2 outline-offset-2 outline-blue-600")}
                  style={{
                    left: a.x * lw,
                    top: a.y * lh,
                    ...(a.kind === "text"
                      ? { color: a.color, fontSize: a.fontSize * scale, lineHeight: TEXT_LINE_HEIGHT, whiteSpace: "pre", fontFamily: /^[\x20-\x7E\n]*$/.test(a.text) ? "Helvetica, Arial, sans-serif" : undefined }
                      : { width: a.width * lw, height: a.height * lh, backgroundColor: a.kind === "highlight" ? `color-mix(in srgb, ${a.color} 35%, transparent)` : undefined }),
                  }}
                >
                  {a.kind === "text" && a.text}
                  {a.kind === "stamp" && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={blobUrl(a.image)} alt="" draggable={false} className="size-full" />
                  )}
                  {active && (
                    <>
                      <span onPointerDown={(e) => startDrag(e, a, true)} className="absolute -bottom-2.5 -right-2.5 size-4 cursor-nwse-resize touch-none rounded-full border-2 border-white bg-blue-600" />
                      <button type="button" aria-label={L("Delete", "মুছুন")} onPointerDown={(e) => e.stopPropagation()} onClick={() => onDelete(a.id)} className="absolute -right-3 -top-3 grid size-5 cursor-pointer place-items-center rounded-full bg-red-600 text-white"><X className="size-3" /></button>
                    </>
                  )}
                </div>
              )}
            </div>
          );
        })}
        {draft && draft.length > 1 && (
          <svg className="pointer-events-none absolute inset-0 size-full" fill="none">
            {tool === "highlight" ? (
              <rect x={Math.min(draft[0].x, draft[1].x) * w} y={Math.min(draft[0].y, draft[1].y) * h} width={Math.abs(draft[1].x - draft[0].x) * w} height={Math.abs(draft[1].y - draft[0].y) * h} fill={highlightColor} fillOpacity={0.35} />
            ) : (
              <path d={path(draft, 0, 0, w, h)} stroke={inkColor} strokeWidth={2 * scale} strokeLinecap="round" strokeLinejoin="round" />
            )}
          </svg>
        )}
      </div>
    </div>
  );
}
