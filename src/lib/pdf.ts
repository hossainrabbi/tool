import { degrees, PDFDocument, rgb, StandardFonts, type PDFFont, type PDFImage, type PDFPage } from "pdf-lib";
import { canvasToBlob } from "@/lib/image-utils";

/** Error codes shown to the visitor as a translated message (see `pdfErrorText`). */
export type PdfErrorCode = "encrypted" | "unreadable";
export class PdfError extends Error {
  constructor(public code: PdfErrorCode) {
    super(code);
  }
}

export function pdfErrorText(err: unknown, L: (en: string, bn: string) => string): string {
  return err instanceof PdfError && err.code === "encrypted"
    ? L("This PDF is locked with a password. Remove the password first.", "এই PDF পাসওয়ার্ড দিয়ে লক করা। আগে পাসওয়ার্ড সরান।")
    : L("This PDF could not be processed. The file may be damaged.", "এই PDF নিয়ে কাজ করা যায়নি। ফাইলটি নষ্ট হতে পারে।");
}

export async function loadPdf(data: ArrayBuffer): Promise<PDFDocument> {
  try {
    return await PDFDocument.load(data);
  } catch (err) {
    throw new PdfError(/encrypt/i.test(String(err)) ? "encrypted" : "unreadable");
  }
}

export function pdfBlob(bytes: Uint8Array): Blob {
  return new Blob([bytes as Uint8Array<ArrayBuffer>], { type: "application/pdf" });
}

/** Opens a PDF for rendering. pdf.js takes over the buffer, so it gets a copy. */
export async function openPdfForRender(data: ArrayBuffer) {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
  const cdn = `https://cdn.jsdelivr.net/npm/pdfjs-dist@${pdfjs.version}`;
  try {
    return await pdfjs.getDocument({
      data: new Uint8Array(data.slice(0)),
      // Only fetched for PDFs that rely on fonts they do not include.
      standardFontDataUrl: `${cdn}/standard_fonts/`,
      cMapUrl: `${cdn}/cmaps/`,
      cMapPacked: true,
      wasmUrl: `${cdn}/wasm/`,
    }).promise;
  } catch (err) {
    throw new PdfError((err as Error)?.name === "PasswordException" ? "encrypted" : "unreadable");
  }
}

type RenderDoc = Awaited<ReturnType<typeof openPdfForRender>>;

/** Renders one page (1-based) to a canvas, never larger than a browser can hold. */
export async function renderPdfPage(doc: RenderDoc, pageNumber: number, dpi: number) {
  const page = await doc.getPage(pageNumber);
  const size = page.getViewport({ scale: 1 });
  const scale = Math.min(dpi / 72, 8000 / Math.max(size.width, size.height));
  const viewport = page.getViewport({ scale });
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(viewport.width));
  canvas.height = Math.max(1, Math.round(viewport.height));
  await page.render({ canvas, viewport, background: "#ffffff" }).promise;
  page.cleanup();
  return { canvas, width: size.width, height: size.height };
}

/** Rebuilds a PDF from page images. Text can no longer be selected, but scans shrink a lot. */
export async function rasterizePdf(
  data: ArrayBuffer,
  dpi: number,
  quality: number,
  onPage: (done: number, total: number) => void
): Promise<Uint8Array> {
  const doc = await openPdfForRender(data);
  try {
    const out = await PDFDocument.create();
    for (let i = 1; i <= doc.numPages; i++) {
      const { canvas, width, height } = await renderPdfPage(doc, i, dpi);
      const jpg = await out.embedJpg(await (await canvasToBlob(canvas, "image/jpeg", quality)).arrayBuffer());
      canvas.width = canvas.height = 0;
      out.addPage([width, height]).drawImage(jpg, { x: 0, y: 0, width, height });
      onPage(i, doc.numPages);
    }
    return await out.save();
  } finally {
    await doc.loadingTask.destroy();
  }
}

export interface PlacedPage {
  page: PDFPage;
  /** Clockwise rotation the page is viewed at */
  rotation: number;
  /** Size as seen on screen, in points */
  width: number;
  height: number;
  /** Converts a point as seen on screen (origin top left) to PDF coordinates */
  map: (x: number, y: number) => { x: number; y: number };
}

/** Works out where "on screen" positions are on a page that may be rotated or cropped. */
export function placePage(page: PDFPage, extraRotation = 0): PlacedPage {
  const rotation = (((page.getRotation().angle + extraRotation) % 360) + 360) % 360;
  const { x: ox, y: oy, width: w, height: h } = page.getCropBox();
  const side = rotation === 90 || rotation === 270;
  const map = (vx: number, vy: number) => {
    const p =
      rotation === 90 ? { x: vy, y: vx }
      : rotation === 180 ? { x: w - vx, y: vy }
      : rotation === 270 ? { x: w - vy, y: h - vx }
      : { x: vx, y: h - vy };
    return { x: p.x + ox, y: p.y + oy };
  };
  return { page, rotation, width: side ? h : w, height: side ? w : h, map };
}

const LINE = 1.25;
/** Distance from the top of a line to its baseline, as a part of the font size. */
const BASELINE = 0.95;
export const TEXT_LINE_HEIGHT = LINE;

interface TextStyle {
  size: number;
  color: string;
  bold?: boolean;
  opacity?: number;
}

function hexRgb(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  return rgb(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
}

/** Writes text into a PDF. Bangla and other scripts are drawn as sharp images. */
export class PdfTextWriter {
  private fonts = new Map<boolean, PDFFont>();
  private images = new Map<string, { image: PDFImage; width: number; height: number }>();
  constructor(private doc: PDFDocument) {}

  private async font(bold: boolean) {
    let f = this.fonts.get(bold);
    if (!f) {
      f = await this.doc.embedFont(bold ? StandardFonts.HelveticaBold : StandardFonts.Helvetica);
      this.fonts.set(bold, f);
    }
    return f;
  }

  private async image(text: string, { size, color, bold }: TextStyle) {
    const key = `${text}|${size}|${color}|${bold}`;
    const cached = this.images.get(key);
    if (cached) return cached;
    const family = getComputedStyle(document.body).fontFamily || "sans-serif";
    const font = `${bold ? 700 : 400} ${size * 4}px ${family}`;
    await document.fonts.load(font, text).catch(() => undefined);
    const canvas = document.createElement("canvas");
    let ctx = canvas.getContext("2d")!;
    ctx.font = font;
    const lines = text.split("\n");
    const width = Math.max(...lines.map((l) => ctx.measureText(l).width), 1) + size;
    canvas.width = Math.ceil(width);
    canvas.height = Math.ceil(lines.length * size * 4 * LINE + size);
    ctx = canvas.getContext("2d")!;
    ctx.font = font;
    ctx.fillStyle = color;
    lines.forEach((l, i) => ctx.fillText(l, 0, (i * LINE + BASELINE) * size * 4));
    const png = await (await canvasToBlob(canvas, "image/png")).arrayBuffer();
    const made = { image: await this.doc.embedPng(png), width: canvas.width / 4, height: canvas.height / 4 };
    this.images.set(key, made);
    return made;
  }

  async width(text: string, style: TextStyle): Promise<number> {
    if (/^[\x20-\x7E]*$/.test(text)) return (await this.font(!!style.bold)).widthOfTextAtSize(text, style.size);
    return (await this.image(text, style)).width - style.size / 4;
  }

  /** Draws text with its top left corner at (x, y) on screen, turned `tilt` degrees counter-clockwise. */
  async draw(p: PlacedPage, text: string, x: number, y: number, style: TextStyle, tilt = 0) {
    const rad = (tilt * Math.PI) / 180;
    const rotate = degrees(p.rotation + tilt);
    // Moves (dx, dy) from the top left corner along the tilted text
    const at = (dx: number, dy: number) =>
      p.map(x + dx * Math.cos(rad) + dy * Math.sin(rad), y - dx * Math.sin(rad) + dy * Math.cos(rad));
    if (/^[\x20-\x7E\n]*$/.test(text)) {
      const font = await this.font(!!style.bold);
      text.split("\n").forEach((line, i) =>
        p.page.drawText(line, { ...at(0, (i * LINE + BASELINE) * style.size), size: style.size, font, color: hexRgb(style.color), opacity: style.opacity, rotate })
      );
      return;
    }
    const { image, width, height } = await this.image(text, style);
    p.page.drawImage(image, { ...at(0, height), width, height, opacity: style.opacity, rotate });
  }
}
