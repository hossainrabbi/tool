export interface ExifSummary {
  make?: string;
  model?: string;
  software?: string;
  dateTaken?: string;
  gps?: { lat: number; lng: number };
}

const TYPE_SIZE: Record<number, number> = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 7: 1, 9: 4, 10: 8 };

/** Finds the TIFF block holding EXIF data in a JPEG, PNG or WebP file. */
function findTiff(view: DataView): number | null {
  const ascii = (o: number, n: number) => {
    let s = "";
    for (let i = 0; i < n && o + i < view.byteLength; i++) s += String.fromCharCode(view.getUint8(o + i));
    return s;
  };
  const len = view.byteLength;
  if (len < 16) return null;

  if (view.getUint16(0) === 0xffd8) {
    let o = 2;
    while (o + 4 < len && view.getUint8(o) === 0xff) {
      const marker = view.getUint8(o + 1);
      if (marker === 0xda || marker === 0xd9) return null;
      if (marker === 0xe1 && ascii(o + 4, 4) === "Exif") return o + 10;
      o += 2 + view.getUint16(o + 2);
    }
  } else if (view.getUint32(0) === 0x89504e47) {
    let o = 8;
    while (o + 8 < len) {
      if (ascii(o + 4, 4) === "eXIf") return o + 8;
      o += 12 + view.getUint32(o);
    }
  } else if (ascii(0, 4) === "RIFF" && ascii(8, 4) === "WEBP") {
    let o = 12;
    while (o + 8 < len) {
      const size = view.getUint32(o + 4, true);
      if (ascii(o, 4) === "EXIF") return ascii(o + 8, 4) === "Exif" ? o + 14 : o + 8;
      o += 8 + size + (size % 2);
    }
  }
  return null;
}

/** Reads camera, date and GPS position from EXIF. Returns null when there is no EXIF block. */
export function parseExif(buffer: ArrayBuffer): ExifSummary | null {
  const view = new DataView(buffer);
  try {
    const base = findTiff(view);
    if (base === null) return null;
    const order = view.getUint16(base);
    if (order !== 0x4949 && order !== 0x4d4d) return null;
    const le = order === 0x4949;

    type Entry = { type: number; count: number; at: number };
    const readIfd = (offset: number) => {
      const entries = new Map<number, Entry>();
      const start = base + offset;
      const n = view.getUint16(start, le);
      for (let i = 0; i < n; i++) {
        const e = start + 2 + i * 12;
        const type = view.getUint16(e + 2, le);
        const count = view.getUint32(e + 4, le);
        const inline = (TYPE_SIZE[type] ?? 1) * count <= 4;
        entries.set(view.getUint16(e, le), {
          type,
          count,
          at: inline ? e + 8 : base + view.getUint32(e + 8, le),
        });
      }
      return entries;
    };
    const text = (e?: Entry) => {
      if (!e || e.type !== 2) return undefined;
      const bytes = new Uint8Array(buffer, e.at, Math.min(e.count, 200));
      return new TextDecoder().decode(bytes).replace(/\0[\s\S]*$/, "").trim() || undefined;
    };
    const pointer = (e?: Entry) => (e ? view.getUint32(e.at, le) : null);
    const degrees = (e?: Entry) => {
      if (!e || e.type !== 5 || e.count < 3) return null;
      const part = (i: number) => {
        const den = view.getUint32(e.at + i * 8 + 4, le);
        return den ? view.getUint32(e.at + i * 8, le) / den : 0;
      };
      return part(0) + part(1) / 60 + part(2) / 3600;
    };

    const main = readIfd(view.getUint32(base + 4, le));
    const out: ExifSummary = {
      make: text(main.get(0x010f)),
      model: text(main.get(0x0110)),
      software: text(main.get(0x0131)),
      dateTaken: text(main.get(0x0132)),
    };
    const exifAt = pointer(main.get(0x8769));
    if (exifAt) out.dateTaken = text(readIfd(exifAt).get(0x9003)) ?? out.dateTaken;
    const gpsAt = pointer(main.get(0x8825));
    if (gpsAt) {
      const gps = readIfd(gpsAt);
      const lat = degrees(gps.get(2));
      const lng = degrees(gps.get(4));
      if (lat !== null && lng !== null && (lat !== 0 || lng !== 0)) {
        out.gps = {
          lat: text(gps.get(1)) === "S" ? -lat : lat,
          lng: text(gps.get(3)) === "W" ? -lng : lng,
        };
      }
    }
    return out;
  } catch {
    // Truncated or malformed EXIF
    return null;
  }
}
