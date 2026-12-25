import { degrees, LineCapStyle, PDFDocument, rgb, type PDFImage } from "pdf-lib";
import { parseColor } from "@/lib/color";
import { loadPdf, PdfTextWriter, placePage } from "@/lib/pdf";
import type { PdfAnnotation, PdfPageItem } from "./types";

function color(hex: string) {
  const [r, g, b] = parseColor(hex) ?? [0, 0, 0];
  return rgb(r / 255, g / 255, b / 255);
}

/** Builds a new PDF with the chosen pages, order, rotation and annotations. */
export async function exportEditedPdf(
  source: ArrayBuffer,
  pages: PdfPageItem[],
  annotations: PdfAnnotation[]
): Promise<Uint8Array> {
  const src = await loadPdf(source);
  const out = await PDFDocument.create();
  const writer = new PdfTextWriter(out);
  const images = new Map<Blob, PDFImage>();
  const copies = await out.copyPages(src, pages.map((p) => p.sourceIndex));

  for (const [i, meta] of pages.entries()) {
    const page = out.addPage(copies[i]);
    for (const a of annotations.filter((x) => x.pageUid === meta.uid)) {
      // Each annotation is placed in the orientation it was drawn in.
      const p = placePage(page, a.angle);
      const [x, y] = [a.x * p.width, a.y * p.height];
      if (a.kind === "text") {
        await writer.draw(p, a.text, x, y, { size: a.fontSize, color: a.color });
      } else if (a.kind === "draw") {
        const pts = a.points.map((q) => p.map(x + q.x * p.width, y + q.y * p.height));
        for (let k = 1; k < pts.length; k++) {
          page.drawLine({ start: pts[k - 1], end: pts[k], thickness: a.strokeWidth, color: color(a.color), lineCap: LineCapStyle.Round });
        }
      } else {
        const [width, height] = [a.width * p.width, a.height * p.height];
        const box = { ...p.map(x, y + height), width, height, rotate: degrees(p.rotation) };
        if (a.kind === "highlight") {
          page.drawRectangle({ ...box, color: color(a.color), opacity: 0.35 });
        } else {
          let image = images.get(a.image);
          if (!image) {
            const bytes = await a.image.arrayBuffer();
            image = a.image.type === "image/png" ? await out.embedPng(bytes) : await out.embedJpg(bytes);
            images.set(a.image, image);
          }
          page.drawImage(image, box);
        }
      }
    }
    page.setRotation(degrees((page.getRotation().angle + meta.rotation) % 360));
  }
  return out.save();
}
