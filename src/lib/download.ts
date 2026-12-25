import { saveAs as fileSaverSaveAs } from "file-saver";
import { trackToolUse } from "@/lib/analytics";

/** Saves a file and records an anonymous "tool completed" event. */
export function saveAs(blob: Blob, filename: string) {
  fileSaverSaveAs(blob, filename);
  trackToolUse("download");
}

export async function dataUrlToBlob(dataUrl: string): Promise<Blob> {
  return (await fetch(dataUrl)).blob();
}
