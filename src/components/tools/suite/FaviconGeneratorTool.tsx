"use client";

import React, { useState } from "react";
import JSZip from "jszip";
import { Archive, Loader2 } from "lucide-react";
import { Dropzone } from "@/components/tools/Dropzone";
import { CopyButton, ErrorNote, Field, Panel, useL } from "@/components/tools/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { blobUrl } from "@/lib/blob-url";
import { saveAs } from "@/lib/download";
import { canvasToBlob, loadImageElement } from "@/lib/image-utils";

const HTML = `<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">`;

/** Packs PNG images into one .ico file. */
function buildIco(images: Array<{ size: number; data: Uint8Array }>): Blob {
  const head = new DataView(new ArrayBuffer(6 + images.length * 16));
  head.setUint16(2, 1, true);
  head.setUint16(4, images.length, true);
  let offset = head.byteLength;
  images.forEach(({ size, data }, i) => {
    const at = 6 + i * 16;
    head.setUint8(at, size);
    head.setUint8(at + 1, size);
    head.setUint16(at + 4, 1, true);
    head.setUint16(at + 6, 32, true);
    head.setUint32(at + 8, data.length, true);
    head.setUint32(at + 12, offset, true);
    offset += data.length;
  });
  return new Blob([head.buffer, ...images.map((i) => i.data as Uint8Array<ArrayBuffer>)], { type: "image/x-icon" });
}

export function FaviconGeneratorTool() {
  const L = useL();
  const [files, setFiles] = useState<File[]>([]);
  const [name, setName] = useState("My Website");
  const [bg, setBg] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  const generate = async () => {
    setBusy(true);
    setError(false);
    try {
      const img = await loadImageElement(blobUrl(files[0]));
      // An SVG without its own size reports 0
      const [iw, ih] = [img.naturalWidth || 512, img.naturalHeight || 512];
      const render = (size: number) => {
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = size;
        const ctx = canvas.getContext("2d")!;
        ctx.imageSmoothingQuality = "high";
        // Apple shows transparent icons on black, so that one always gets a background.
        const fill = bg || (size === 180 ? "#ffffff" : "");
        if (fill) {
          ctx.fillStyle = fill;
          ctx.fillRect(0, 0, size, size);
        }
        const k = size / Math.max(iw, ih);
        ctx.drawImage(img, (size - iw * k) / 2, (size - ih * k) / 2, iw * k, ih * k);
        return canvasToBlob(canvas, "image/png");
      };
      const zip = new JSZip();
      const ico: Array<{ size: number; data: Uint8Array }> = [];
      for (const size of [16, 32, 48]) {
        const png = await render(size);
        ico.push({ size, data: new Uint8Array(await png.arrayBuffer()) });
        if (size !== 48) zip.file(`favicon-${size}x${size}.png`, png);
      }
      zip.file("favicon.ico", buildIco(ico));
      zip.file("apple-touch-icon.png", await render(180));
      zip.file("icon-192x192.png", await render(192));
      zip.file("icon-512x512.png", await render(512));
      zip.file("site.webmanifest", JSON.stringify({
        name, short_name: name, display: "standalone", start_url: "/", background_color: bg || "#ffffff", theme_color: bg || "#ffffff",
        icons: [192, 512].map((s) => ({ src: `/icon-${s}x${s}.png`, sizes: `${s}x${s}`, type: "image/png" })),
      }, null, 2));
      zip.file("head.html", HTML);
      saveAs(await zip.generateAsync({ type: "blob" }), "favicon-pack.zip");
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <Dropzone files={files} onFilesChange={(f) => { setFiles(f); setError(false); }} accept="image/*" multiple={false} title={L("Drop your logo, square works best", "আপনার লোগো দিন, বর্গাকার হলে ভালো")} />
      <Panel>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={L("Website name", "ওয়েবসাইটের নাম")}><Input value={name} onChange={(e) => setName(e.target.value)} /></Field>
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-muted-foreground">{L("Background", "ব্যাকগ্রাউন্ড")}</p>
            <div className="flex items-center gap-3">
              <input type="color" aria-label={L("Background color", "ব্যাকগ্রাউন্ডের রঙ")} value={bg || "#ffffff"} onChange={(e) => setBg(e.target.value)} className="size-10 cursor-pointer rounded-lg border border-border bg-transparent p-0.5" />
              <Button type="button" size="sm" variant={bg ? "outline" : "secondary"} onClick={() => setBg("")}>{L("Transparent", "স্বচ্ছ")}</Button>
            </div>
          </div>
        </div>
        {error && <ErrorNote>{L("This image could not be read.", "ছবিটি পড়া যায়নি।")}</ErrorNote>}
        <div className="flex justify-end"><Button type="button" onClick={generate} disabled={!files[0] || busy} className="gap-2">{busy ? <Loader2 className="size-4 animate-spin" /> : <Archive className="size-4" />}{L("Download icon pack (ZIP)", "আইকন প্যাক ডাউনলোড (ZIP)")}</Button></div>
      </Panel>
      <Panel className="space-y-3">
        <div className="flex items-center justify-between"><h2 className="text-sm font-semibold">{L("Put this in your page head", "পেজের head অংশে বসান")}</h2><CopyButton text={HTML} /></div>
        <pre className="overflow-auto rounded-lg bg-muted/60 p-3 font-mono text-xs">{HTML}</pre>
      </Panel>
    </div>
  );
}
