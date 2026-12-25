import { blobUrl } from "@/lib/blob-url";
export interface MetadataTag {
  type: "EXIF" | "XMP" | "IPTC" | "C2PA / AI" | "PNG Text" | "ICC Profile" | "Comment";
  label: string;
  aiRelated?: boolean;
}

export interface ImageMetadataReport {
  format: string;
  tags: MetadataTag[];
  hasAiSignals: boolean;
  totalTags: number;
}

const AI_KEYWORDS = [
  "c2pa",
  "jumbf",
  "midjourney",
  "dall-e",
  "dalle",
  "stable diffusion",
  "sdxl",
  "comfyui",
  "automatic1111",
  "firefly",
  "imagen",
  "ai-generated",
  "trainedalgorithmicmedia",
  "compositewithtrainedalgorithmicmedia",
  "negative prompt",
  "novelai",
  "bing image creator",
  "ideogram",
];

/** Whole-word match: "ImageNumber" must not count as "Imagen". */
const AI_PATTERN = new RegExp(`(?<![a-z0-9])(?:${AI_KEYWORDS.join("|")})(?![a-z0-9])`, "i");

function containsAiKeyword(text: string): boolean {
  return AI_PATTERN.test(text);
}

function readAscii(bytes: Uint8Array, start: number, length: number): string {
  const end = Math.min(bytes.length, start + length);
  let out = "";
  for (let i = start; i < end; i++) {
    const code = bytes[i];
    out += code >= 32 && code <= 126 ? String.fromCharCode(code) : " ";
  }
  return out;
}

export function formatBytes(bytes: number): string {
  if (bytes <= 0) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function stripExtension(filename: string): string {
  const dot = filename.lastIndexOf(".");
  return dot > 0 ? filename.slice(0, dot) : filename;
}

/** Keeps PNG/WebP (transparency); everything else becomes JPEG. */
export function keepFormatMime(file: File): string {
  return file.type === "image/png" || file.type === "image/webp" ? file.type : "image/jpeg";
}

export function extensionFromMime(mime: string): string {
  if (mime === "image/png") return "png";
  if (mime === "image/webp") return "webp";
  if (mime === "image/avif") return "avif";
  return "jpg";
}

/**
 * Inspects binary JPEG/PNG/WebP headers in-browser to detect EXIF, XMP, IPTC,
 * ICC, PNG text chunks, and C2PA / AI-generation metadata markers.
 */
export async function inspectImageMetadata(
  file: File
): Promise<ImageMetadataReport> {
  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  const view = new DataView(buffer);
  const tags: MetadataTag[] = [];
  const seen = new Set<string>();

  const pushTag = (tag: MetadataTag) => {
    const key = `${tag.type}:${tag.label}`;
    if (!seen.has(key)) {
      seen.add(key);
      tags.push(tag);
    }
  };

  let format = file.type.replace("image/", "").toUpperCase() || "IMAGE";

  // ── JPEG Parsing (0xFF 0xD8) ───────────────────────────────────────────
  if (bytes.length > 4 && bytes[0] === 0xff && bytes[1] === 0xd8) {
    format = "JPEG";
    let offset = 2;
    while (offset + 4 < bytes.length) {
      if (bytes[offset] !== 0xff) break;
      const marker = bytes[offset + 1];
      // Start of Scan -> stop reading header segments
      if (marker === 0xda || marker === 0xd9) break;
      const length = view.getUint16(offset + 2, false);
      if (length < 2 || offset + 2 + length > bytes.length) break;

      const segmentStart = offset + 4;
      const segmentText = readAscii(bytes, segmentStart, Math.min(length - 2, 4096));
      const aiRelated = containsAiKeyword(segmentText);

      if (marker === 0xe1) {
        if (segmentText.startsWith("Exif")) {
          pushTag({
            type: "EXIF",
            label: aiRelated ? "EXIF (AI / Software tag)" : "EXIF camera & device data",
            aiRelated,
          });
        } else if (segmentText.includes("ns.adobe.com/xap") || segmentText.includes("<x:xmpmeta")) {
          pushTag({
            type: "XMP",
            label: aiRelated ? "XMP (AI / C2PA provenance)" : "XMP / Adobe metadata",
            aiRelated,
          });
        }
      } else if (marker === 0xe2) {
        if (segmentText.startsWith("ICC_PROFILE")) {
          pushTag({ type: "ICC Profile", label: "Embedded ICC color profile" });
        }
      } else if (marker === 0xeb) {
        pushTag({
          type: "C2PA / AI",
          label: "JUMBF / C2PA content credentials (APP11)",
          aiRelated: true,
        });
      } else if (marker === 0xed) {
        pushTag({
          type: "IPTC",
          label: aiRelated ? "IPTC / Photoshop (AI marker)" : "IPTC / Photoshop metadata",
          aiRelated,
        });
      } else if (marker === 0xfe) {
        const preview = segmentText.trim().slice(0, 48);
        pushTag({
          type: "Comment",
          label: preview ? `COM: ${preview}` : "Embedded JPEG comment",
          aiRelated,
        });
      }

      offset += 2 + length;
    }
  }
  // ── PNG Parsing (89 50 4E 47) ──────────────────────────────────────────
  else if (
    bytes.length > 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  ) {
    format = "PNG";
    let offset = 8;
    while (offset + 8 < bytes.length) {
      const length = view.getUint32(offset, false);
      const chunkType = readAscii(bytes, offset + 4, 4);
      const dataStart = offset + 8;
      if (dataStart + length > bytes.length) break;

      if (chunkType === "tEXt" || chunkType === "iTXt" || chunkType === "zTXt") {
        const sample = readAscii(bytes, dataStart, Math.min(length, 2048));
        const keyPart = sample.split(" ")[0]?.slice(0, 32) || chunkType;
        // Stable Diffusion / ComfyUI store their settings under these PNG keywords.
        const aiRelated =
          /^(parameters|prompt|workflow)$/i.test(keyPart) || containsAiKeyword(sample);
        pushTag({
          type: aiRelated ? "C2PA / AI" : "PNG Text",
          label: `${chunkType}: ${keyPart}`,
          aiRelated,
        });
      } else if (chunkType === "eXIf") {
        pushTag({ type: "EXIF", label: "PNG eXIf metadata chunk" });
      } else if (chunkType === "caBX") {
        pushTag({
          type: "C2PA / AI",
          label: "C2PA provenance manifest (caBX)",
          aiRelated: true,
        });
      } else if (chunkType === "iCCP") {
        pushTag({ type: "ICC Profile", label: "Embedded ICC color profile" });
      } else if (chunkType === "IEND") {
        break;
      }

      offset += 12 + length;
    }
  }
  // ── WebP Parsing (RIFF....WEBP) ────────────────────────────────────────
  else if (
    bytes.length > 12 &&
    readAscii(bytes, 0, 4) === "RIFF" &&
    readAscii(bytes, 8, 4) === "WEBP"
  ) {
    format = "WEBP";
    let offset = 12;
    while (offset + 8 < bytes.length) {
      const chunkType = readAscii(bytes, offset, 4);
      const length = view.getUint32(offset + 4, true);
      const dataStart = offset + 8;
      if (dataStart + length > bytes.length) break;

      if (chunkType === "EXIF") {
        const sample = readAscii(bytes, dataStart, Math.min(length, 2048));
        const aiRelated = containsAiKeyword(sample);
        pushTag({
          type: "EXIF",
          label: aiRelated ? "WebP EXIF (AI / Software)" : "WebP EXIF chunk",
          aiRelated,
        });
      } else if (chunkType === "XMP ") {
        const sample = readAscii(bytes, dataStart, Math.min(length, 2048));
        const aiRelated = containsAiKeyword(sample);
        pushTag({
          type: "XMP",
          label: aiRelated ? "WebP XMP (AI / C2PA)" : "WebP XMP chunk",
          aiRelated,
        });
      } else if (chunkType === "ICCP") {
        pushTag({ type: "ICC Profile", label: "Embedded ICC color profile" });
      }

      offset += 8 + length + (length % 2);
    }
  }

  return {
    format,
    tags,
    hasAiSignals: tags.some((t) => Boolean(t.aiRelated)),
    totalTags: tags.length,
  };
}

export function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Failed to decode image"));
    img.src = src;
  });
}

export function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality = 0.92
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error(`Unable to encode image as ${mimeType}`));
        }
      },
      mimeType,
      quality
    );
  });
}

export function isAvifEncodingSupported(): boolean {
  if (typeof document === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    canvas.width = 2;
    canvas.height = 2;
    const dataUrl = canvas.toDataURL("image/avif");
    return dataUrl.startsWith("data:image/avif");
  } catch {
    return false;
  }
}

export interface CleanEncodeOptions {
  targetMime?: string;
  quality?: number;
  maxWidth?: number;
  maxHeight?: number;
  backgroundColor?: string;
  /** Lowers the quality below `quality` as far as needed to fit. PNG has no quality, so it ignores this. */
  maxBytes?: number;
}

/**
 * Re-encodes any browser-decodable image via HTML5 Canvas.
 * Canvas re-encoding completely drops EXIF, XMP, IPTC, C2PA, and PNG text metadata.
 */
export async function reencodeCleanImage(
  file: File,
  options: CleanEncodeOptions = {}
): Promise<{
  blob: Blob;
  width: number;
  height: number;
  originalWidth: number;
  originalHeight: number;
  mime: string;
}> {
  const img = await loadImageElement(blobUrl(file));
  const originalWidth = img.naturalWidth;
  const originalHeight = img.naturalHeight;

  let width = originalWidth;
  let height = originalHeight;

  if (options.maxWidth && options.maxWidth > 0 && width > options.maxWidth) {
    const ratio = options.maxWidth / width;
    width = Math.round(width * ratio);
    height = Math.round(height * ratio);
  }
  if (options.maxHeight && options.maxHeight > 0 && height > options.maxHeight) {
    const ratio = options.maxHeight / height;
    width = Math.round(width * ratio);
    height = Math.round(height * ratio);
  }

  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, width);
  canvas.height = Math.max(1, height);

  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context is unavailable");

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  const targetMime = options.targetMime ?? keepFormatMime(file);

  if (options.backgroundColor) {
    ctx.fillStyle = options.backgroundColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  } else if (targetMime === "image/jpeg") {
    // Fill transparent regions with white when converting to JPEG
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

  const quality = options.quality ?? 0.92;
  let blob = await canvasToBlob(canvas, targetMime, quality);

  if (options.maxBytes && blob.size > options.maxBytes && blob.type !== "image/png") {
    // Look for the best quality that still fits, but never go below a usable one.
    let low = Math.min(quality, 0.25);
    let high = quality;
    blob = await canvasToBlob(canvas, targetMime, low);
    for (let i = 0; i < 4 && blob.size <= options.maxBytes && high - low > 0.01; i++) {
      const middle = (low + high) / 2;
      const attempt = await canvasToBlob(canvas, targetMime, middle);
      if (attempt.size <= options.maxBytes) {
        low = middle;
        blob = attempt;
      } else {
        high = middle;
      }
    }
  }

  return {
    blob,
    width: canvas.width,
    height: canvas.height,
    originalWidth,
    originalHeight,
    mime: blob.type || targetMime,
  };
}
