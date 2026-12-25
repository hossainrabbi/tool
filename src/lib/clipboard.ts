import { trackToolUse } from "@/lib/analytics";

/** Copies text, with a fallback for browsers/contexts without the async Clipboard API. */
export async function copyToClipboard(text: string): Promise<boolean> {
  if (!text) return false;
  let ok = false;
  try {
    await navigator.clipboard.writeText(text);
    ok = true;
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    area.style.cssText = "position:fixed;opacity:0";
    document.body.appendChild(area);
    area.select();
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    area.remove();
  }
  if (ok) trackToolUse("copy");
  return ok;
}
