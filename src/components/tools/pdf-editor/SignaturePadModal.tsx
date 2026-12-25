"use client";

import React, { useRef, useState } from "react";
import { Check, Eraser } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useConfirm } from "@/components/shared/Confirm";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n/context";
import { canvasToBlob } from "@/lib/image-utils";

interface SignaturePadModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (image: Blob) => void;
}

export function SignaturePadModal({
  open,
  onOpenChange,
  onSave,
}: SignaturePadModalProps) {
  const { locale } = useI18n();
  const confirm = useConfirm();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const [inkColor, setInkColor] = useState("#0f172a");
  const [hasStroke, setHasStroke] = useState(false);

  const getCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    canvas.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    const { x, y } = getCoords(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.strokeStyle = inkColor;
    ctx.lineWidth = 6;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const { x, y } = getCoords(e);
    ctx.lineTo(x, y);
    ctx.stroke();
    setHasStroke(true);
  };

  const handlePointerUp = () => {
    drawingRef.current = false;
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasStroke(false);
  };

  const handleInsert = async () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || !hasStroke) return;
    // Cut away the empty space, so the signature is placed at its real size.
    const { width: w, height: h } = canvas;
    const { data } = ctx.getImageData(0, 0, w, h);
    let [x0, y0, x1, y1] = [w, h, 0, 0];
    for (let i = 3; i < data.length; i += 4) {
      if (!data[i]) continue;
      const x = ((i - 3) / 4) % w;
      const y = Math.floor((i - 3) / 4 / w);
      x0 = Math.min(x0, x);
      x1 = Math.max(x1, x);
      y0 = Math.min(y0, y);
      y1 = Math.max(y1, y);
    }
    const out = document.createElement("canvas");
    out.width = x1 - x0 + 9;
    out.height = y1 - y0 + 9;
    out.getContext("2d")?.drawImage(canvas, 4 - x0, 4 - y0);
    onSave(await canvasToBlob(out, "image/png"));
    handleClear();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {locale === "bn" ? "স্বাক্ষর আঁকুন" : "Draw Your Signature"}
          </DialogTitle>
          <DialogDescription>
            {locale === "bn"
              ? "নিচের ঘরে আপনার স্বাক্ষর আঁকুন। এটি পিডিএফ পৃষ্ঠায় স্ট্যাম্প হিসেবে যুক্ত হবে।"
              : "Sign below with your mouse or finger to place it cleanly on the current PDF page."}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <canvas
            ref={canvasRef}
            width={1280}
            height={440}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="aspect-[32/11] w-full touch-none rounded-xl border border-dashed border-border bg-white cursor-crosshair shadow-inner"
          />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {["#0f172a", "#1d4ed8", "#dc2626"].map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setInkColor(c)}
                  className={`size-6 rounded-full border-2 cursor-pointer ${
                    inkColor === c ? "border-foreground scale-110" : "border-border"
                  }`}
                  style={{ backgroundColor: c }}
                  aria-label={`Ink color ${c}`}
                />
              ))}
            </div>

            <div className="flex items-center gap-2">
              <Button type="button" variant="outline" size="sm" disabled={!hasStroke} onClick={() => confirm(locale === "bn" ? "স্বাক্ষরটি মুছবেন?" : "Clear the signature?", handleClear)} className="gap-1.5">
                <Eraser className="size-3.5" />
                {locale === "bn" ? "মুছুন" : "Clear"}
              </Button>
              <Button type="button" size="sm" onClick={handleInsert} disabled={!hasStroke} className="gap-1.5">
                <Check className="size-3.5" />
                {locale === "bn" ? "পৃষ্ঠায় বসান" : "Insert Signature"}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
