/**
 * Stable object URLs for Blobs/Files.
 *
 * Pages are kept alive between navigations (Cache Components / Activity), and
 * React replays effects when they are shown again. Revoking a URL in an effect
 * cleanup therefore breaks previews when a visitor comes back. Here a URL lives
 * exactly as long as its Blob: it is revoked once the Blob is garbage-collected.
 */
const urls = new WeakMap<Blob, string>();
const registry =
  typeof FinalizationRegistry === "undefined"
    ? null
    : new FinalizationRegistry<string>((url) => URL.revokeObjectURL(url));

export function blobUrl(blob: Blob): string;
export function blobUrl(blob: Blob | null | undefined): string | null;
export function blobUrl(blob: Blob | null | undefined): string | null {
  if (!blob) return null;
  const existing = urls.get(blob);
  if (existing) return existing;
  const url = URL.createObjectURL(blob);
  urls.set(blob, url);
  registry?.register(blob, url);
  return url;
}
